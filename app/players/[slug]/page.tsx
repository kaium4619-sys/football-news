import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  User,
  MapPin,
  Trophy,
  Shield,
  ChevronLeft,
  ChevronRight,
  Calendar,
  BarChart2,
  Star,
  TrendingUp,
  Newspaper,
  AlertCircle,
} from "lucide-react";
import {
  FAMOUS_PLAYERS,
  ALL_TEAMS,
  getVerifiedApiFootballPlayerId,
} from "@/lib/api-mock";
import { TEAM_DETAILS } from "@/lib/team-details";
import { fetchPlayerWithStatus, type ApiFootballPlayerPayload } from "@/lib/api-football";
import { sql } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { getPrimaryCategory } from "@/lib/tag-utils";

export const revalidate = 3600;
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface ResolvedPlayer {
  name: string;
  slug: string;
  team: string;
  teamSlug: string | null;
  country: string;
  position: string;
  image: string;
  /** Internal tag ID from FAMOUS_PLAYERS used strictly for existing article tag matching. */
  tagId: number | null;
  /** Verified API-Football ID (null for placeholder IDs 137-142 and TEAM_DETAILS-only players). */
  apiFootballId: number | null;
}

function findTeamSlugByName(teamName: string): string | null {
  const lower = teamName.toLowerCase();
  const match = ALL_TEAMS.find(
    (t) =>
      t.name.toLowerCase() === lower ||
      t.name.toLowerCase().replace(/\s*f\.c\.$/i, "") === lower
  );
  return match ? slugify(match.name) : null;
}

const findPlayerBySlug = cache((slug: string): ResolvedPlayer | null => {
  const famous = FAMOUS_PLAYERS.find((p) => slugify(p.name) === slug);
  if (famous) {
    return {
      name: famous.name,
      slug,
      team: famous.team,
      teamSlug: findTeamSlugByName(famous.team),
      country: famous.country,
      position: famous.position,
      image: famous.image,
      tagId: famous.id,
      apiFootballId: getVerifiedApiFootballPlayerId(famous.id),
    };
  }

  for (const teamId of Object.keys(TEAM_DETAILS)) {
    const teamDetail = TEAM_DETAILS[Number(teamId)];
    const kp = teamDetail?.keyPlayers.find((p) => slugify(p.name) === slug);
    if (kp) {
      const teamBase = ALL_TEAMS.find((t) => t.id === Number(teamId));
      const teamName = teamBase?.name || teamDetail.name || "Unknown Team";
      return {
        name: kp.name,
        slug,
        team: teamName,
        teamSlug: teamBase ? slugify(teamBase.name) : null,
        country: kp.nationality,
        position: kp.position,
        image: kp.image,
        tagId: null,
        apiFootballId: null,
      };
    }
  }

  return null;
});

const getCachedPlayerStats = cache(async (apiFootballId: number | null) => {
  return fetchPlayerWithStatus(apiFootballId, 2024);
});

const getPlayerNews = cache(async (player: ResolvedPlayer) => {
  const nameForms = Array.from(
    new Set([
      player.name.toLowerCase(),
      player.slug.toLowerCase(),
      player.slug.replace(/-/g, " ").toLowerCase(),
    ])
  );
  const playerTag = player.tagId !== null ? `player:${player.tagId}` : null;

  return sql`
    select title, slug, tags
    from posts
    where published = true
      and (
        (${playerTag}::text is not null and tags @> array[${playerTag}]::text[])
        or exists (
          select 1
          from unnest(coalesce(tags, array[]::text[])) as t
          where lower(t) = any(${nameForms}::text[])
        )
      )
    order by created_at desc
    limit 5
  `.catch((err) => {
    console.error("[PlayerPage] Neon news query error:", err);
    return [];
  });
});

interface GenuineStatItem {
  label: string;
  value: string | number;
  icon: typeof Calendar;
}

function extractGenuineStats(payload: ApiFootballPlayerPayload): GenuineStatItem[] {
  const firstStat = payload.statistics?.[0] as
    | {
        games?: { appearences?: number | null; appearances?: number | null; rating?: string | null };
        goals?: { total?: number | null; assists?: number | null; saves?: number | null };
        passes?: { accuracy?: number | null };
      }
    | undefined;

  if (!firstStat) return [];

  const items: GenuineStatItem[] = [];
  const appearances = firstStat.games?.appearences ?? firstStat.games?.appearances;
  if (typeof appearances === "number") {
    items.push({ label: "Appearances", value: appearances, icon: Calendar });
  }
  if (typeof firstStat.goals?.total === "number") {
    items.push({ label: "Goals", value: firstStat.goals.total, icon: Star });
  }
  if (typeof firstStat.goals?.assists === "number") {
    items.push({ label: "Assists", value: firstStat.goals.assists, icon: Trophy });
  }
  if (typeof firstStat.goals?.saves === "number") {
    items.push({ label: "Saves", value: firstStat.goals.saves, icon: Shield });
  }
  if (typeof firstStat.passes?.accuracy === "number") {
    items.push({ label: "Pass Accuracy", value: `${firstStat.passes.accuracy}%`, icon: BarChart2 });
  } else if (firstStat.games?.rating) {
    const parsedRating = Number(firstStat.games.rating);
    if (!Number.isNaN(parsedRating) && parsedRating > 0) {
      items.push({ label: "Avg Rating", value: parsedRating.toFixed(2), icon: BarChart2 });
    }
  }

  return items;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const player = findPlayerBySlug(slug);
  if (!player) {
    return {
      title: "Player Not Found",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${player.name} — Profile & News`,
    description: `Latest football news, club information, and profile details for ${player.name}.`,
    alternates: {
      canonical: `https://www.footballpulse.online/players/${slug}`,
    },
    openGraph: {
      title: `${player.name} — Profile & News`,
      description: `Latest football news, club information, and profile details for ${player.name}.`,
      url: `https://www.footballpulse.online/players/${slug}`,
      type: "profile",
    },
  };
}

export default async function PlayerPage({ params }: PageProps) {
  const { slug } = await params;
  const playerInfo = findPlayerBySlug(slug);

  if (!playerInfo) {
    notFound();
  }

  const [recentNews, statsResult] = await Promise.all([
    getPlayerNews(playerInfo),
    getCachedPlayerStats(playerInfo.apiFootballId),
  ]);

  const genuineStats =
    statsResult.status === "ok" ? extractGenuineStats(statsResult.data) : [];
  const firstName = playerInfo.name.split(" ")[0];

  let unavailableDetail = "Live season statistics are not available from the football data provider right now.";
  if (statsResult.status === "rate_limited") {
    unavailableDetail = "Live statistics are temporarily rate-limited. Please check back shortly.";
  } else if (statsResult.status === "unverified_id") {
    unavailableDetail = "Verified live statistics are not linked for this player profile.";
  }

  return (
    <div className="min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            "name": playerInfo.name,
            "jobTitle": "Soccer Player",
            "nationality": {
              "@type": "Country",
              "name": playerInfo.country,
            },
            "memberOf": {
              "@type": "SportsOrganization",
              "name": playerInfo.team,
            },
            ...(playerInfo.image ? { image: playerInfo.image } : {}),
            "url": `https://www.footballpulse.online/players/${slugify(playerInfo.name)}`,
          }),
        }}
      />
      {/* Hero Section */}
      <div className="relative w-full h-[50vh] sm:h-[60vh] bg-card overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background z-0" />
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50 z-0" />

        <div className="absolute inset-0 z-10 container mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-12">
          <Link
            href="/competitions"
            className="absolute top-6 left-4 sm:left-6 lg:left-8 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group z-50 bg-background/50 backdrop-blur-md px-4 py-2 rounded-full"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold uppercase tracking-wider text-xs">Back</span>
          </Link>

          <div className="flex flex-col md:flex-row items-center md:items-end gap-8 relative z-20">
            {/* Player Avatar */}
            <div className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-full border-4 border-background shadow-2xl overflow-hidden bg-muted/20 flex-shrink-0 group flex items-center justify-center">
              {playerInfo.image ? (
                <>
                  <Image src={playerInfo.image} alt={playerInfo.name} aria-hidden="true" fill className="object-cover blur-2xl opacity-50 scale-110" />
                  <Image
                    src={playerInfo.image}
                    alt={playerInfo.name}
                    fill
                    sizes="(max-width: 640px) 192px, 256px"
                    className="object-contain object-center group-hover:scale-110 transition-transform duration-700 z-10"
                  />
                </>
              ) : (
                <User className="w-24 h-24 text-muted-foreground" />
              )}
            </div>

            {/* Player Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary mb-4 border border-primary/30 shadow-[0_0_15px_rgba(var(--primary),0.3)]">
                <Star className="w-4 h-4 fill-primary" />
                <span className="text-xs font-black uppercase tracking-widest">{playerInfo.position}</span>
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-foreground to-foreground/60 drop-shadow-sm">
                {playerInfo.name}
              </h1>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6 text-sm sm:text-base font-bold text-muted-foreground">
                {playerInfo.teamSlug ? (
                  <Link
                    href={`/teams/${playerInfo.teamSlug}`}
                    className="flex items-center gap-2 bg-background/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-border/50 hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    <Shield className="w-5 h-5 text-primary" />
                    <span className="uppercase tracking-wider">{playerInfo.team}</span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 bg-background/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-border/50">
                    <Shield className="w-5 h-5 text-primary" />
                    <span className="uppercase tracking-wider">{playerInfo.team}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 bg-background/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-border/50">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span className="uppercase tracking-wider">{playerInfo.country}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Overview (Genuine API data only — never fabricated) */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-black uppercase tracking-tight">Season Stats</h2>
              </div>
              {genuineStats.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {genuineStats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className="bg-card border border-border rounded-3xl p-6 flex flex-col items-center justify-center text-center group hover:border-primary/50 hover:bg-primary/5 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <span className="text-3xl font-black tracking-tighter mb-1">{stat.value}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-card border border-border rounded-3xl p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center shrink-0">
                    <AlertCircle className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">Player statistics are currently unavailable.</p>
                    <p className="text-sm text-muted-foreground mt-1">{unavailableDetail}</p>
                  </div>
                </div>
              )}
            </section>

            {/* Player News */}
            <section className="pt-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Newspaper className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-black uppercase tracking-tight">Latest News</h2>
                </div>
              </div>
              <div className="space-y-4">
                {recentNews && recentNews.length > 0 ? recentNews.map((post, idx) => (
                  <Link href={`/news/${post.slug}`} key={idx} className="block group bg-card border border-border rounded-2xl p-5 sm:p-6 hover:border-primary/50 transition-all hover:-translate-y-1">
                    <div className="flex flex-col sm:flex-row gap-4 justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/20 text-primary">
                            {getPrimaryCategory(post.tags) || "Player News"}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold leading-tight group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                      </div>
                      <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                        <ChevronRight className="w-6 h-6" />
                      </div>
                    </div>
                  </Link>
                )) : (
                  <p className="text-muted-foreground italic">No news available for this player yet.</p>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Bio Card */}
            <div className="bg-card border border-border rounded-[32px] overflow-hidden">
              <div className="p-6 sm:p-8 bg-gradient-to-br from-card to-muted border-b border-border/50">
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">About {firstName}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {playerInfo.name} is a professional {playerInfo.position.toLowerCase()} representing {playerInfo.team} and the {playerInfo.country} national team.
                </p>
              </div>
              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Position</span>
                  <span className="font-black">{playerInfo.position}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Club</span>
                  {playerInfo.teamSlug ? (
                    <Link href={`/teams/${playerInfo.teamSlug}`} className="font-black hover:text-primary transition-colors">
                      {playerInfo.team}
                    </Link>
                  ) : (
                    <span className="font-black">{playerInfo.team}</span>
                  )}
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Nationality</span>
                  <span className="font-black">{playerInfo.country}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
