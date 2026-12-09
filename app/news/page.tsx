import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Latest Football News | Breaking Stories & Analysis",
  description: "Read the latest football news, expert analysis, and breaking stories across all major leagues worldwide.",
  alternates: { canonical: "https://www.footballpulse.online/news" },
  openGraph: {
    title: "Latest Football News | Breaking Stories & Analysis",
    description: "Read the latest football news, expert analysis, and breaking stories across all major leagues worldwide.",
    url: "https://www.footballpulse.online/news",
    siteName: "Football Pulse",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://www.footballpulse.online/logo.png",
        width: 512,
        height: 512,
        alt: "Football Pulse News",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Latest Football News | Breaking Stories & Analysis",
    description: "Read the latest football news, expert analysis, and breaking stories across all major leagues worldwide.",
    images: ["https://www.footballpulse.online/logo.png"],
  },
};
import { createClient } from "@supabase/supabase-js";
import NewsletterForm from "@/components/NewsletterForm";
import { proxyImageUrl } from "@/lib/utils";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const NEWS_CATEGORIES = [
  { label: "All", tag: null },
  { label: "Transfers", tag: "topic:transfers" },
  { label: "Premier League", tag: "competition:39" },
  { label: "Champions League", tag: "competition:2" },
  { label: "La Liga", tag: "competition:140" },
  { label: "Serie A", tag: "competition:135" },
  { label: "Bundesliga", tag: "competition:78" },
  { label: "World Cup", tag: "competition:1" },
  { label: "International", tag: "topic:matches" },
  { label: "Ligue 1", tag: "competition:61" },
];

export const dynamic = "force-dynamic";

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;

  const selectedCat = NEWS_CATEGORIES.find(c => c.label === category) || NEWS_CATEGORIES[0];

  let query = supabase
    .from("posts")
    .select("*")
    .eq("published", true);

  if (selectedCat.tag) {
    query = query.contains("tags", [selectedCat.tag]);
  }

  const { data: posts } = await query.order("created_at", { ascending: false });

  const featuredPost = posts?.[0];
  const otherPosts = posts?.slice(1) ?? [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-8">

        {/* Header */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-black tracking-tight uppercase">Football News</h1>
            <div className="flex items-center gap-2 text-primary font-bold text-sm bg-primary/10 px-4 py-2 rounded-full">
              <TrendingUp className="w-4 h-4" /> Trending Now
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {NEWS_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={`/news${cat.tag ? `?category=${cat.label}` : ''}`}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${selectedCat.label === cat.label ? "bg-primary text-primary-foreground" : "bg-card border border-border hover:border-primary/50"
                  }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Featured Post */}
        {featuredPost && (
          <Link href={`/news/${featuredPost.slug}`} className="group relative rounded-3xl overflow-hidden aspect-[16/9] md:aspect-[21/9] border border-border bg-black">
            {featuredPost.image_url ? (
              <>
                <Image src={proxyImageUrl(featuredPost.image_url)} alt={featuredPost.title} aria-hidden="true" fill className="object-cover blur-3xl opacity-60 scale-110" />
                <Image src={proxyImageUrl(featuredPost.image_url)} alt={featuredPost.title} fill sizes="100vw" priority className="object-cover object-center transition-transform duration-700 group-hover:scale-105 z-10" />
              </>
            ) : (
              <div className="w-full h-full bg-muted" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-20" />
            <div className="absolute bottom-0 left-0 p-4 sm:p-6 md:p-12 w-full max-w-4xl flex flex-col gap-3 z-30">
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-white leading-tight line-clamp-3 md:line-clamp-none">{featuredPost.title}</h2>
              {featuredPost.meta_description && (
                <p className="text-white/70 text-sm sm:text-base hidden md:block line-clamp-2">{featuredPost.meta_description}</p>
              )}
            </div>
          </Link>
        )}

        {/* Posts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 flex flex-col gap-8">
            {otherPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {otherPosts.map(post => (
                  <Link key={post.id} href={`/news/${post.slug}`} className="flex flex-col gap-4 group">
                    <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-border bg-black">
                      {post.image_url ? (
                        <>
                          <Image src={proxyImageUrl(post.image_url)} alt={post.title} aria-hidden="true" fill className="object-cover blur-2xl opacity-50 scale-110" />
                          <Image src={proxyImageUrl(post.image_url)} alt={post.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain object-center group-hover:scale-105 transition-transform duration-500 z-10" />
                        </>
                      ) : (
                        <div className="w-full h-full bg-muted" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors">{post.title}</h3>
                      {post.meta_description && (
                        <p className="text-muted-foreground text-sm line-clamp-2">{post.meta_description}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No posts yet in this category.</p>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-8">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-primary rounded-full"></span> Latest Posts
              </h3>
              <div className="space-y-6">
                {posts?.slice(0, 3).map(post => (
                  <Link key={post.id} href={`/news/${post.slug}`} className="flex gap-4 items-center group">
                    <div className="w-12 h-12 rounded-xl bg-muted/30 flex-shrink-0 overflow-hidden relative">
                      {post.image_url && <Image src={proxyImageUrl(post.image_url)} alt={post.title} fill className="object-cover object-center" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm leading-tight group-hover:text-primary transition-colors line-clamp-2">{post.title}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-primary/10 p-6 border border-primary/20">
              <h3 className="font-bold text-sm text-primary uppercase mb-2">Newsletter</h3>
              <p className="text-xs text-muted-foreground mb-4">Get the latest football news delivered to your inbox daily.</p>
              <NewsletterForm />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}