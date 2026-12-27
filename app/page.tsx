import Link from "next/link";
import { searchClinics } from "@/lib/db";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 100).trim();
  const clinics = await searchClinics(q);
  return (
    <>
      <section className="stack">
        <h1>Know before you go.</h1>
        <p>The rules are taped to the clinic door. Read them here, before you pay for the bus.</p>
        <form className="search" action="/" role="search">
          <input name="q" type="search" defaultValue={q} aria-label="Clinic or town" placeholder="Clinic or town" />
          <button className="btn">Search</button>
        </form>
      </section>
      <section className="stack">
        <h2>{q ? `Clinics matching “${q}”` : "Recently added clinics"}</h2>
        {clinics.length ? (
          <ul className="list">{clinics.map((c) => (
            <li key={c.id}><Link href={`/c/${c.id}`}><b>{c.name}</b><span className="soft">{c.town}, {c.country}</span></Link></li>
          ))}</ul>
        ) : <p className="soft">{q ? "We don't have this clinic yet." : "No clinics have been added yet."} If you are there now, a photo of the notice helps everyone after you.</p>}
        <div><Link className="btn quiet" href="/add">Add a clinic&apos;s notice</Link></div>
      </section>
    </>
  );
}
