import "server-only";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import type { Clinic, Notice, Visit } from "./types";

let client: ReturnType<typeof createClient> | undefined;
/** Signs as the app's own AWS role. Server only: this bypasses row level security. */
export function db() {
  return (client ??= createClient(process.env.AMPLIFY_BACKEND_URL!, { awsCredentialsProvider: fromNodeProviderChain() }));
}
function must<T>({ data, error }: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (error) throw new Error(`Database: ${error.message}`);
  return data as NonNullable<T>;
}

export async function searchClinics(q: string): Promise<Clinic[]> {
  let query = db().from("clinics").select("id,name,town,country").order("created_at", { ascending: false }).limit(20);
  // Each word must match the name, town or country. Only letters and digits reach the filter.
  for (const w of q.split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean).slice(0, 5)) query = query.or(`name.ilike.*${w}*,town.ilike.*${w}*,country.ilike.*${w}*`);
  return must(await query) as Clinic[];
}
export async function getClinic(id: string): Promise<Clinic | null> {
  const { data, error } = await db().from("clinics").select("id,name,town,country").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as Clinic | null;
}
export async function getNotices(clinicId: string): Promise<Notice[]> {
  const all = must(await db().from("notices").select("id,clinic_id,visit_type,language,rules,flags,created_at")
    .eq("clinic_id", clinicId).eq("hidden", false).order("created_at", { ascending: false }).limit(100)) as Notice[];
  const seen = new Set<string>(); // newest notice per visit type
  return all.filter((n) => !seen.has(n.visit_type) && seen.add(n.visit_type));
}
export async function getVisits(clinicId: string): Promise<Visit[]> {
  return must(await db().from("visits").select("visit_type,seen,missing,created_at").eq("clinic_id", clinicId)
    .order("created_at", { ascending: false }).limit(1000)) as Visit[];
}
export type Totals = { clinics: number; notices: number; visits: number; seen: number; card_visits: number; card_seen: number; missing: Record<string, number> };
export const getTotals = async () => must(await db().rpc("totals")) as Totals;
