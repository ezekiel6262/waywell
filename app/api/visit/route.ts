import { db } from "@/lib/db";
import { allowed, body, fail, tooMany } from "@/lib/guard";
import { has, isUuid, MISSING, VISIT_TYPES } from "@/lib/types";

export async function POST(req: Request) {
  const b = await body(req);
  if (!b || !isUuid(b.clinicId) || !has(VISIT_TYPES, b.visitType) || typeof b.seen !== "boolean") return fail("Please answer each question.");
  if (!b.seen && !has(MISSING, b.missing)) return fail("Tell us why you were sent home.");
  if (!(await allowed(req, "visit"))) return tooMany();
  const { error } = await db().from("visits").insert({
    clinic_id: b.clinicId, visit_type: b.visitType, seen: b.seen, missing: b.seen ? null : b.missing, used_card: b.usedCard === true,
  });
  if (error) { console.error("visit_failed", error.code); return fail("We couldn't save that. Please try again.", 500); }
  return Response.json({ ok: true });
}
