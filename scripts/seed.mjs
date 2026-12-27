// Checks every quote against the clinic's live page, then adds or refreshes the cards.
//   node scripts/seed.mjs                 check only
//   node scripts/seed.mjs <backend-url>   check, then save (needs AWS credentials for the app's account)
import { execFileSync } from "node:child_process";
import clinics from "../data/clinics.mjs";

const flat = (s) => s.replace(/&nbsp;|&#160;/g, " ").replace(/&#0?39;|&#x27;|&rsquo;|&#8217;|[’‘]/g, "'").replace(/&ndash;|&#8211;|–/g, "-").replace(/&amp;/g, "&").replace(/\s+/g, "").toLowerCase();
const pages = new Map();
for (const url of new Set(clinics.map((c) => c.url))) {
  const raw = execFileSync("curl", ["-sSfL", "-m", "30", "--", url], { maxBuffer: 2e7 }).toString();
  pages.set(url, flat(raw.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, "")));
}
let bad = 0;
for (const c of clinics) for (const r of c.rules) if (!pages.get(c.url).includes(flat(r.quote))) { bad++; console.log(`NOT ON PAGE  ${c.name}: ${r.quote}`); }
console.log(`${clinics.length} clinics, ${clinics.flatMap((c) => c.rules).length} rules, ${bad} not found`);
if (bad) process.exit(1);

const backend = process.argv[2];
if (backend) {
  const { createClient } = await import("@aws-amplifygen3/backend-client-js");
  const { fromNodeProviderChain } = await import("@aws-sdk/credential-providers");
  const db = createClient(backend, { awsCredentialsProvider: fromNodeProviderChain() });
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const today = new Date().toISOString().slice(0, 10);
  for (const c of clinics) {
    const key = { name: c.name, town: c.town, country: c.country };
    const found = ok(await db.from("clinics").select("id").match(key).maybeSingle())
      ?? ok(await db.from("clinics").insert({ ...key, address: c.address }).select("id").single());
    const old = ok(await db.from("notices").select("id,rules").match({ clinic_id: found.id, visit_type: c.type, source_url: c.url }).maybeSingle());
    const card = { rules: c.rules, source_checked: today };
    if (old) {
      ok(await db.from("notices").update(card).eq("id", old.id));
      ok(await db.from("translations").delete().eq("notice_id", old.id));
    } else ok(await db.from("notices").insert({ ...card, clinic_id: found.id, visit_type: c.type, source_url: c.url }));
    console.log(old ? "refreshed" : "added", c.name);
  }
}
