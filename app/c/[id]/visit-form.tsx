"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/post";
import { MISSING, VISIT_TYPES } from "@/lib/types";

export default function VisitForm({ clinicId }: { clinicId: string }) {
  const router = useRouter();
  const [seen, setSeen] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy"); setError("");
    const r = await post("/api/visit", { clinicId, seen, visitType: f.get("visitType"), missing: f.get("missing"), usedCard: f.get("usedCard") === "yes" });
    if ("error" in r) { setError(r.error); setState("idle"); return; }
    setState("done"); router.refresh();
  }
  if (state === "done") return <p role="status" className="warn">Thank you. The next person will know.</p>;
  return (
    <form className="stack noprint" onSubmit={submit}>
      <h2>Have you been here?</h2>
      <fieldset><legend>Were you seen?</legend><div className="choices">
        <label className="choice"><input type="radio" name="seen" required onChange={() => setSeen(true)} /><span>Yes, I was seen</span></label>
        <label className="choice"><input type="radio" name="seen" required onChange={() => setSeen(false)} /><span>No, I was sent home</span></label>
      </div></fieldset>
      {seen !== null && <>
        <label className="tight">What was the visit for?
          <select name="visitType" required defaultValue=""><option value="" disabled>Choose one</option>
            {Object.entries(VISIT_TYPES).filter(([k]) => k !== "any").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        {!seen && <fieldset><legend>Why were you sent home?</legend><div className="choices">
          {Object.entries(MISSING).map(([k, v]) => <label className="choice" key={k}><input type="radio" name="missing" value={k} required /><span>{v}</span></label>)}
        </div></fieldset>}
        <fieldset><legend>Did you check Waywell before going?</legend><div className="choices">
          <label className="choice"><input type="radio" name="usedCard" value="yes" required /><span>Yes</span></label>
          <label className="choice"><input type="radio" name="usedCard" value="no" required /><span>No</span></label>
        </div></fieldset>
        <div><button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send report"}</button></div>
        <p className="soft">No name, no account and no medical details.</p>
      </>}
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}
