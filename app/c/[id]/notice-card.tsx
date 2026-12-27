"use client";
import { useEffect, useState } from "react";
import { LANGUAGES, RULE_KINDS, type Lang, type Rule, type RuleKind } from "@/lib/types";
import { post } from "@/lib/post";

type Props = { id: string; title: string; clinic: string; rules: Rule[]; language: string; added: string; seen: number; lastSeen: string | null;
  source: string | null; checked: string | null; old: boolean; flagged: boolean; sentHome: { label: string; count: number }[] };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const people = (n: number) => (n === 1 ? "1 visitor" : `${n} visitors`);

export default function NoticeCard(p: Props) {
  const [lang, setLang] = useState(p.language);
  const [rules, setRules] = useState(p.rules);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [showPhoto, setShowPhoto] = useState(false);
  const [noPhoto, setNoPhoto] = useState(Boolean(p.source));
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);
  const known = Object.hasOwn(LANGUAGES, p.language);

  async function change(next: string) {
    setMsg("");
    if (next === p.language) { setLang(next); setRules(p.rules); return; }
    setBusy(true);
    const r = await post<{ rules: Rule[] }>("/api/translate", { noticeId: p.id, lang: next });
    setBusy(false);
    if ("error" in r) return setMsg(r.error);
    setLang(next); setRules(r.rules);
  }
  function listen() {
    if (!("speechSynthesis" in window)) return setMsg("This browser can't read aloud.");
    speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const u = new SpeechSynthesisUtterance(rules.map((r) => r.text).join(". "));
    u.lang = lang; u.rate = 0.9;
    u.onend = () => setSpeaking(false);
    u.onerror = (e) => { setSpeaking(false); if (e.error !== "canceled" && e.error !== "interrupted") setMsg("This phone has no voice for that language."); };
    setSpeaking(true); speechSynthesis.speak(u);
  }
  async function share() {
    const text = `${p.clinic}: ${p.title}\n${rules.map((r) => `• ${r.text}`).join("\n")}\n(${p.source && p.checked ? `From the clinic's website, checked ${day(p.checked)}` : `Added ${p.added}`}. Rules can change.)`;
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setMsg("Copied. Paste it into any message."); }
    } catch (e) { if ((e as Error).name !== "AbortError") setMsg("Sharing didn't work. You can copy the page address."); }
  }
  async function flag() {
    const r = await post("/api/flag", { noticeId: p.id });
    setMsg("error" in r ? r.error : "Thank you. We've noted that this card looks wrong.");
  }

  return (
    <article className="notice" aria-busy={busy}>
      <div className="tight"><h2>{p.title}</h2><p className="origin">{p.source ? "From the clinic's website" : "From the notice at the clinic"}</p></div>
      {p.flagged && <p className="warn">Several visitors say this card is wrong. Check with the clinic first.</p>}
      {p.old && <p className="warn">May have changed. Nobody has confirmed this in the last 2 months.</p>}
      <div className="stack" lang={lang} dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"}>
        {(Object.keys(RULE_KINDS) as RuleKind[]).map((k) => {
          const items = rules.filter((r) => r.kind === k);
          return items.length > 0 && (
            <div className="group" key={k}><h3 lang="en" dir="ltr">{RULE_KINDS[k]}</h3>
              <ul className="rules">{items.map((r, i) => (
                <li key={i}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#1c6b55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{r.text}</span></li>
              ))}</ul></div>
          );
        })}
      </div>
      <div className="trust">
        <strong>{p.seen ? `${people(p.seen)} got seen since this was added, last one ${p.lastSeen}` : "Not confirmed by a visitor yet"}</strong>
        <span className="soft">{p.source && p.checked ? <>Checked against <a href={p.source} target="_blank" rel="noopener">the clinic&apos;s page</a> on {day(p.checked)}. The door may say something different</> : <>Notice added {p.added}</>}{lang !== p.language && ". Translated by computer, so check anything important"}</span>
        {p.sentHome.map((s) => <span key={s.label}>{people(s.count)} sent home: {s.label.toLowerCase()}</span>)}
      </div>
      <div className="stack noprint">
        <div className="row">
          <button className="btn" onClick={share}>Share</button>
          <button className="btn quiet" onClick={listen} aria-pressed={speaking}>{speaking ? "Stop" : "Listen"}</button>
          <button className="btn quiet" onClick={() => print()}>Print</button>
          {!noPhoto && <button className="btn quiet" onClick={() => setShowPhoto(!showPhoto)} aria-expanded={showPhoto}>{showPhoto ? "Hide photo" : "See the photo"}</button>}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {showPhoto && !noPhoto && <img className="photo" src={`/photo/${p.id}`} alt={`The original notice at ${p.clinic}`} onError={() => { setNoPhoto(true); setMsg("This card was typed in, so it has no photo."); }} />}
        <label className="tight">Language
          <select value={lang} disabled={busy} onChange={(e) => change(e.target.value)}>
            {!known && <option value={p.language}>Original</option>}
            {(Object.keys(LANGUAGES) as Lang[]).map((l) => <option key={l} value={l}>{LANGUAGES[l]}</option>)}
          </select>
        </label>
        <p role="status">{busy ? "Translating…" : msg}</p>
        <div><button className="link" onClick={flag}>This card is wrong</button></div>
      </div>
    </article>
  );
}
