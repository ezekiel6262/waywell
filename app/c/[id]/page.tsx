import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getClinic, getNotices, getVisits } from "@/lib/db";
import { ago, isUuid, MISSING, STALE_DAYS, VISIT_TYPES, type Missing } from "@/lib/types";
import NoticeCard from "./notice-card";
import VisitForm from "./visit-form";

type Props = { params: Promise<{ id: string }> };
const load = async (props: Props) => { const { id } = await props.params; return isUuid(id) ? getClinic(id) : null; };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await load(props);
  return c ? { title: c.name, description: `What to bring to ${c.name}, ${c.town}, and when to arrive.` } : { title: "Clinic not found" };
}

export default async function ClinicPage(props: Props) {
  await connection();
  const clinic = await load(props);
  if (!clinic) notFound();
  const [notices, visits] = await Promise.all([getNotices(clinic.id), getVisits(clinic.id)]);
  const now = new Date().getTime();
  return (
    <>
      <div className="tight"><h1>{clinic.name}</h1><p className="soft">{clinic.address ?? `${clinic.town}, ${clinic.country}`}</p></div>
      {notices.map((n) => {
        // Only visits after this notice was added say anything about it.
        const mine = visits.filter((v) => v.created_at > n.created_at && (n.visit_type === "any" || v.visit_type === n.visit_type));
        const seen = mine.filter((v) => v.seen);
        const reasons = new Map<Missing, number>();
        for (const v of mine) if (v.missing) reasons.set(v.missing, (reasons.get(v.missing) ?? 0) + 1);
        const last = [seen[0]?.created_at, n.source_checked, n.created_at].reduce<string>((a, b) => (b && new Date(b) > new Date(a) ? b : a), n.source_checked ?? n.created_at);
        return (
          <NoticeCard key={n.id} id={n.id} title={VISIT_TYPES[n.visit_type]} clinic={clinic.name} rules={n.rules} language={n.language}
            added={ago(n.created_at, now)} seen={seen.length} lastSeen={seen.length ? ago(seen[0].created_at, now) : null}
            source={n.source_url} checked={n.source_checked}
            old={now - new Date(last).getTime() > STALE_DAYS * 864e5} flagged={n.flags >= 3}
            sentHome={[...reasons].sort((a, b) => b[1] - a[1]).map(([m, count]) => ({ label: MISSING[m], count }))} />
        );
      })}
      {!notices.length && <p>Nobody has added this clinic&apos;s notices yet.</p>}
      <div className="noprint"><Link className="btn quiet" href={`/add?clinic=${clinic.id}`}>{notices.some((n) => !n.source_url) ? "The notice has changed" : "Add the notice on its door"}</Link></div>
      <VisitForm clinicId={clinic.id} />
    </>
  );
}
