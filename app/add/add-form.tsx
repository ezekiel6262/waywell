"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/post";
import { RULE_KINDS, VISIT_TYPES, type Clinic, type Rule, type RuleKind } from "@/lib/types";

/** Shrinks the photo. Redrawing it also drops hidden details such as the location it was taken. */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const [max, quality] of [[1600, 0.75], [1280, 0.65], [1000, 0.5]]) {
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL("image/jpeg", quality).split(",")[1];
    if (data.length < 600_000) return data;
  }
  throw new Error("too large");
}
type Reading = { ok: true; rules: Rule[]; language: string } | { ok: false; reason: string };
const REASONS: Record<string, string> = {
  people: "A person or private details are visible. Please take the photo again with only the notice in it.",
  not_notice: "That doesn't look like a clinic notice. Please try another photo.",
  unreadable: "We couldn't read this one. Move closer and hold still, or type the rules yourself.",
};
const blank: Rule = { kind: "bring", text: "" };

export default function AddForm({ clinic }: { clinic: Clinic | null }) {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(null);
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [meta, setMeta] = useState({ language: "en", ai: false });
  const [busy, setBusy] = useState<"" | "read" | "save">("");
  const [error, setError] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    setError(""); setBusy("read"); setRules(null); setPhoto(null);
    let data: string;
    try { data = await shrink(file); } catch { setBusy(""); return setError("This photo couldn't be opened. Please try another."); }
    const r = await post<Reading>("/api/read", { photo: data });
    setBusy("");
    if ("error" in r) { setPhoto(data); setRules([blank]); return setError(r.error); }
    if (!r.ok) { if (r.reason === "unreadable") { setPhoto(data); setRules([blank]); } return setError(REASONS[r.reason]); }
    setPhoto(data); setRules(r.rules); setMeta({ language: r.language, ai: true });
  }
  const edit = (i: number, patch: Partial<Rule>) => setRules((rs) => rs!.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy("save"); setError("");
    const r = await post<{ clinicId: string }>("/api/publish", { clinicId: clinic?.id, name: f.get("name"), town: f.get("town"), country: f.get("country"),
      visitType: f.get("visitType"), photo, rules, ...meta });
    if ("error" in r) { setBusy(""); return setError(r.error); }
    router.push(`/c/${r.clinicId}`);
  }

  return (
    <form className="stack" onSubmit={submit} style={{ gap: "2rem" }}>
      <div className="stack">
        <div className="drop">
          <strong>{busy === "read" ? "Reading the notice…" : photo ? "Use a different photo" : "Take or choose a photo"}</strong>
          <span className="soft">Only the notice, never people. If staff ask you not to, don&apos;t.</span>
          <input type="file" accept="image/*" aria-label="Photo of the notice" disabled={!!busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        {!rules && !busy && <div><button type="button" className="link" onClick={() => setRules([blank])}>No photo? Type the rules instead</button></div>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo && <img className="photo" src={`data:image/jpeg;base64,${photo}`} alt="Your photo of the notice" />}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {rules && <>
        <fieldset><legend>{meta.ai ? "Check every line against the notice" : "What does the notice say?"}</legend>
          {rules.map((r, i) => (
            <div className="edit" key={i}>
              <select aria-label={`Type of rule ${i + 1}`} value={r.kind} onChange={(e) => edit(i, { kind: e.target.value as RuleKind })}>
                {Object.entries(RULE_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <textarea aria-label={`Rule ${i + 1}`} rows={Math.max(1, Math.ceil(r.text.length / 30))} required maxLength={200} value={r.text} placeholder="Vaccination card" onChange={(e) => edit(i, { text: e.target.value })} />
              <button type="button" className="link" aria-label={`Remove rule ${i + 1}`} disabled={rules.length === 1} onClick={() => setRules(rules.filter((_, j) => j !== i))}>Remove</button>
            </div>))}
          {rules.length < 15 && <div><button type="button" className="btn quiet" onClick={() => setRules([...rules, blank])}>Add a line</button></div>}
        </fieldset>
        {clinic ? <p><strong>{clinic.name}</strong><br /><span className="soft">{clinic.town}, {clinic.country}</span></p> : <fieldset><legend>Which clinic is it?</legend>
          <label className="tight">Name on the building<input name="name" required minLength={2} maxLength={120} /></label>
          <label className="tight">Town or area<input name="town" required minLength={2} maxLength={80} autoComplete="address-level2" /></label>
          <label className="tight">Country<input name="country" required minLength={2} maxLength={60} autoComplete="country-name" /></label>
        </fieldset>}
        <label className="tight">Who is the notice for?<select name="visitType" defaultValue="any">{Object.entries(VISIT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <div className="tight"><div><button className="btn" disabled={!!busy}>{busy === "save" ? "Publishing…" : "Publish card"}</button></div><p className="soft">Everyone will be able to see this card and photo.</p></div>
      </>}
    </form>
  );
}
