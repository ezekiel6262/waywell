import { aiReady, readNotice } from "@/lib/ai";
import { allowed, body, fail, jpeg, tooMany } from "@/lib/guard";

export async function POST(req: Request) {
  const photo = jpeg((await body(req, 650_000))?.photo);
  if (!photo) return fail("That photo could not be used. Please try another.");
  if (!aiReady()) return fail("Automatic reading is off right now. Please type the rules.", 503);
  if (!(await allowed(req, "read"))) return tooMany();
  try {
    return Response.json(await readNotice(photo));
  } catch (e) {
    console.error("read_failed", (e as Error).name);
    return fail("We couldn't read the photo just now. Try again, or type the rules.", 502);
  }
}
