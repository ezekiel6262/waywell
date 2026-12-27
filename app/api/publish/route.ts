import { db } from "@/lib/db";
import { allowed, body, fail, jpeg, tooMany } from "@/lib/guard";
import { cleanRules, has, isUuid, VISIT_TYPES } from "@/lib/types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = await body(req, 700_000);
  if (!b) return fail("Something was missing. Please try again.");
  const rules = cleanRules(b.rules);
  const clinic = isUuid(b.clinicId) ? b.clinicId : null;
  const [name, town, country] = [str(b.name, 120), str(b.town, 80), str(b.country, 60)];
  if (!rules) return fail("Add at least one rule from the notice.");
  if (!has(VISIT_TYPES, b.visitType)) return fail("Choose what the visit is for.");
  if (!clinic && [name, town, country].some((s) => s.length < 2)) return fail("Add the clinic's name, town and country.");
  if (b.photo && !jpeg(b.photo)) return fail("That photo could not be used.");
  if (!(await allowed(req, "publish"))) return tooMany();
  const { data, error } = await db().rpc("publish_notice", {
    p_clinic: clinic, p_name: name, p_town: town, p_country: country, p_visit_type: b.visitType,
    p_photo: b.photo ?? null, p_language: /^[a-z]{2}$/.test(String(b.language)) ? b.language : "en", p_rules: rules, p_ai: b.ai === true,
  });
  if (error) { console.error("publish_failed", error.code); return fail("We couldn't save that. Please try again.", 500); }
  return Response.json({ clinicId: data });
}
