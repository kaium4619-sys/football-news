import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Proxy image URLs that block direct hotlinking (e.g. Google encrypted thumbnails).
 * Routes them through images.weserv.nl which fetches and serves them freely.
 * Safe to call on any URL — non-blocked URLs are returned unchanged.
 */
export function proxyImageUrl(url: string | null | undefined): string {
  if (url?.includes("supabase.co")) return "/logo.png";
  if (!url) return "";
  // Google encrypted thumbnails block hotlinking from external sites
  if (url.includes("encrypted-tbn0.gstatic.com") || url.includes("encrypted-tbn")) {
    return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&w=800&q=80`;
  }
  return url;
}

const SITE_ORIGIN = "https://www.footballpulse.online";
export const DEFAULT_SEO_IMAGE = `${SITE_ORIGIN}/logo.png`;

/**
 * Resolve an article image URL into a valid absolute HTTPS URL for
 * Open Graph, Twitter Card, and JSON-LD metadata.
 * Falls back to DEFAULT_SEO_IMAGE for missing, malformed, legacy Supabase Storage
 * (HTTP 402), or Google encrypted-tbn thumbnail URLs.
 */
export function resolveSeoImageUrl(url: string | null | undefined): string {
  const trimmed = url?.trim();
  if (!trimmed) return DEFAULT_SEO_IMAGE;

  const lower = trimmed.toLowerCase();
  if (lower.includes("supabase.co") || lower.includes("encrypted-tbn")) {
    return DEFAULT_SEO_IMAGE;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return `${SITE_ORIGIN}${trimmed}`;
  }

  const candidate = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return DEFAULT_SEO_IMAGE;
    }
    if (parsed.protocol === "http:") {
      parsed.protocol = "https:";
    }
    const hostname = parsed.hostname.toLowerCase();
    if (hostname.includes("supabase.co") || hostname.includes("encrypted-tbn")) {
      return DEFAULT_SEO_IMAGE;
    }
    return parsed.toString();
  } catch {
    return DEFAULT_SEO_IMAGE;
  }
}
