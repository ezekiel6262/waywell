import type { Metadata } from "next";
import { connection } from "next/server";
import { getTotals } from "@/lib/db";
import { MISSING, type Missing } from "@/lib/types";

export const metadata: Metadata = { title: "Results" };
export default async function Results() {
  await connection();
  const t = await getTotals();
  const reasons = Object.entries(t.missing).sort((a, b) => b[1] - a[1]);
  const top = reasons[0]?.[1] ?? 1;
  return (<>
    <div className="tight"><h1>Is it working?</h1><p>These are live counts of what visitors told us.</p></div>
    {t.visits === 0 ? <p>No visits have been reported yet. The first reports will appear here.</p> : <>
      <section className="tight"><p className="big">{t.card_seen} of {t.card_visits}</p><p>people who checked Waywell first were seen on that trip.</p>
        <p className="soft">Without checking: {t.seen - t.card_seen} of {t.visits - t.card_visits} were seen.{t.visits < 30 && " These numbers are still small, so read them with care."}</p></section>
      {reasons.length > 0 && <section className="stack"><h2>Why people were sent home</h2><div className="bars">{reasons.map(([k, n]) => (
        <div className="bar" key={k}><span>{MISSING[k as Missing]}: <strong>{n}</strong></span><i style={{ width: `${(n / top) * 100}%` }} /></div>))}</div></section>}
    </>}
    <p className="soft">{t.notices} {t.notices === 1 ? "notice" : "notices"} from {t.clinics} {t.clinics === 1 ? "clinic" : "clinics"}.</p>
  </>);
}
