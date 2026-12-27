import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";

const LIMITS = { read: [15, 300], translate: [30, 300], publish: [15, 1000], visit: [20, 5000], flag: [10, 1000] } as const;

/** The visitor's address as CloudFront saw it. x-forwarded-for is not used: callers can fake it.
 *  One IPv6 connection owns a whole /64, so only that part counts. */
export function visitor(req: Request) {
  const seen = req.headers.get("cloudfront-viewer-address");
  if (!seen) return "local";
  const ip = seen.slice(0, seen.lastIndexOf(":")).replace(/[[\]]/g, "");
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.split("::");
  const a = head.split(":").filter(Boolean), b = tail.split(":").filter(Boolean);
  const full = ip.includes("::") ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b] : a;
  return full.slice(0, 4).map((h) => parseInt(h, 16).toString(16)).join(":");
}

/** Per-person and whole-site daily limits. We keep a one-way hash of the address for two days, never the address. */
export async function allowed(req: Request, action: keyof typeof LIMITS) {
  const ip = visitor(req);
  const day = new Date().toISOString().slice(0, 10);
  const key = createHash("sha256").update(`${process.env.RATE_SALT ?? "waywell"}:${day}:${ip}`).digest("hex").slice(0, 32);
  const [p_max, p_global_max] = LIMITS[action];
  const { data, error } = await db().rpc("take_ticket", { p_key: key, p_action: action, p_max, p_global_max });
  if (error) throw new Error(error.message);
  return data === true;
}
export const fail = (error: string, status = 400) => Response.json({ error }, { status });
export const tooMany = () => fail("Daily limit reached. Please try again tomorrow.", 429);

export async function body(req: Request, maxBytes = 20_000): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try { const v: unknown = JSON.parse(text); return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; }
}
/** Base64 of a JPEG up to about 450 KB, or null. */
export function jpeg(v: unknown): string | null {
  return typeof v === "string" && v.length < 620_000 && v.startsWith("/9j/") && /^[A-Za-z0-9+/]+=*$/.test(v) ? v : null;
}
