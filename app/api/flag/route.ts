import { db } from "@/lib/db";
import { allowed, body, fail, tooMany } from "@/lib/guard";
import { isUuid } from "@/lib/types";

export async function POST(req: Request) {
  const id = (await body(req))?.noticeId;
  if (!isUuid(id)) return fail("Card not found.", 404);
  if (!(await allowed(req, "flag"))) return tooMany();
  const { error } = await db().rpc("flag_notice", { p_id: id });
  return error ? fail("We couldn't save that. Please try again.", 500) : Response.json({ ok: true });
}
