import { aiReady, translate } from "@/lib/ai";
import { db } from "@/lib/db";
import { allowed, body, fail, tooMany } from "@/lib/guard";
import { has, isUuid, LANGUAGES } from "@/lib/types";

export async function POST(req: Request) {
  const b = await body(req);
  if (!isUuid(b?.noticeId) || !has(LANGUAGES, b?.lang)) return fail("Choose a language.");
  const { noticeId, lang } = b as { noticeId: string; lang: keyof typeof LANGUAGES };
  const saved = await db().from("translations").select("rules").eq("notice_id", noticeId).eq("lang", lang).maybeSingle();
  if (saved.data) return Response.json({ rules: saved.data.rules });
  if (!aiReady()) return fail("Translation is off right now.", 503);
  const notice = await db().from("notices").select("rules").eq("id", noticeId).eq("hidden", false).maybeSingle();
  if (!notice.data) return fail("Card not found.", 404);
  if (!(await allowed(req, "translate"))) return tooMany();
  try {
    const rules = await translate(notice.data.rules, lang);
    if (!rules) return fail("We couldn't translate this card.", 502);
    await db().from("translations").upsert({ notice_id: noticeId, lang, rules });
    return Response.json({ rules });
  } catch (e) {
    console.error("translate_failed", (e as Error).name);
    return fail("We couldn't translate this just now. Please try again.", 502);
  }
}
