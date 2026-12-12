export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const email = String(payload?.email || "").trim().toLowerCase();

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
  }

  try {
    const rows = await sql`
      insert into newsletter_subscribers (email) values (${email})
      on conflict (email) do nothing
      returning email`;

    return NextResponse.json(
      { success: true, message: rows.length ? "Email added successfully." : "Email already subscribed." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json({ error: "Could not save email." }, { status: 500 });
  }
}