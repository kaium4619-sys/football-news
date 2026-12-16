import { fetchPlayerWithStatus } from "@/lib/api-football";
import { PLACEHOLDER_PLAYER_IDS } from "@/lib/api-mock";
import { NextResponse } from "next/server";

export const revalidate = 86400;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ error: "Invalid player ID" }, { status: 400 });
    }
    const playerId = parseInt(id, 10);
    if (playerId <= 0 || PLACEHOLDER_PLAYER_IDS.has(playerId)) {
      return NextResponse.json(
        { error: "Player API ID is unverified and cannot be queried" },
        { status: 422 }
      );
    }

    const { searchParams } = new URL(request.url);
    const seasonParam = searchParams.get("season");
    const season = seasonParam && /^\d{4}$/.test(seasonParam) ? parseInt(seasonParam, 10) : 2024;

    const result = await fetchPlayerWithStatus(playerId, season);

    if (result.status === "not_found") {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }
    if (result.status === "rate_limited") {
      return NextResponse.json(
        { error: "Football data provider rate limit reached" },
        { status: 429 }
      );
    }
    if (result.status !== "ok") {
      return NextResponse.json(
        { error: "Player statistics are currently unavailable" },
        { status: 503 }
      );
    }
    return NextResponse.json(result.data);
  } catch (error) {
    console.error("[API-Player] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
