import { db } from "@/lib/db";
import { isUuid } from "@/lib/types";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response(null, { status: 404 });
  const { data } = await db().from("notices").select("photo").eq("id", id).eq("hidden", false).maybeSingle();
  if (!data?.photo) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data.photo, "base64"), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" } });
}
