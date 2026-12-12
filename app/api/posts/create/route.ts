export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { classifyArticle } from "@/lib/classifier";

export async function POST(req: NextRequest) {
  const expected = process.env.POST_API_SECRET;
  if (!expected || req.headers.get("x-api-key") !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { title, subtitle, slug, meta_description, content, image_url, tags: manualTags, keywords, entities } = body ?? {};

  if (!title || !slug || !content) {
    return NextResponse.json({ error: "title, slug and content are required" }, { status: 400 });
  }

  const classification = classifyArticle({ title, subtitle, content, keywords, entities, tags: manualTags });

  try {
    const [post] = await sql`
      insert into posts (title, subtitle, slug, seo_title, meta_description, content, image_url, tags, keywords, published)
      values (
        ${title}, ${subtitle ?? null}, ${slug}, ${classification.seoTitle},
        ${meta_description || classification.seoDescription}, ${content}, ${image_url ?? null},
        ${classification.tags}, ${Array.isArray(keywords) ? keywords : null}, true
      )
      returning id, title, slug, created_at`;

    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, post, classification }, { status: 201 });
  } catch (error: any) {
    const duplicate = error?.code === "23505";
    console.error("Create post error:", error);
    return NextResponse.json(
      { error: duplicate ? "Slug already exists" : "Could not create post" },
      { status: duplicate ? 409 : 500 }
    );
  }
}