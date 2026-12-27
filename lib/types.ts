export const VISIT_TYPES = {
  any: "Any visit", checkup: "Check-up or feeling ill", vaccine: "Child vaccination", pregnancy: "Pregnancy care",
  tests: "Tests and results", medicine: "Medicine collection", specialist: "Specialist or referral",
} as const;
export type VisitType = keyof typeof VISIT_TYPES;

export const MISSING = {
  id: "ID document", copy: "A photocopy", card: "Clinic or vaccination card", referral: "Referral letter", money: "Payment or exact cash",
  late: "Came too late", wrong_day: "Wrong day", full: "All places were taken", other: "Something else",
} as const;
export type Missing = keyof typeof MISSING;

export const RULE_KINDS = { bring: "Bring", time: "When to go", cost: "Cost", limit: "Good to know" } as const;
export type RuleKind = keyof typeof RULE_KINDS;
export type Rule = { kind: RuleKind; text: string; quote?: string };

export const LANGUAGES = {
  en: "English", fr: "Français", es: "Español", pt: "Português", ar: "العربية", hi: "हिन्दी", bn: "বাংলা", ur: "اردو",
  sw: "Kiswahili", ha: "Hausa", yo: "Yorùbá", ig: "Igbo", am: "አማርኛ", zh: "中文",
} as const;
export type Lang = keyof typeof LANGUAGES;

export type Clinic = { id: string; name: string; town: string; country: string; address?: string | null };
export type Notice = { id: string; clinic_id: string; visit_type: VisitType; language: string; rules: Rule[]; flags: number; created_at: string; source_url: string | null; source_checked: string | null };
export type Visit = { visit_type: VisitType; seen: boolean; missing: Missing | null; created_at: string };

export const has = <T extends object>(o: T, k: unknown): k is keyof T => typeof k === "string" && Object.hasOwn(o, k);
export const isUuid = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

/** Accepts only well-formed rules; returns null when nothing usable is left. */
export function cleanRules(input: unknown): Rule[] | null {
  if (!Array.isArray(input)) return null;
  const rules = input.slice(0, 15).flatMap((r): Rule[] => {
    const text = typeof r?.text === "string" ? r.text.replace(/\s+/g, " ").trim().slice(0, 200) : "";
    if (!text || !has(RULE_KINDS, r.kind)) return [];
    const quote = typeof r.quote === "string" ? r.quote.trim().slice(0, 200) : "";
    return [{ kind: r.kind, text, ...(quote && { quote }) }];
  });
  return rules.length ? rules : null;
}

export const STALE_DAYS = 60;
export function ago(iso: string, now = Date.now()) {
  const d = Math.floor((now - new Date(iso).getTime()) / 864e5);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 14 ? `${d} days ago` : d < 60 ? `${Math.floor(d / 7)} weeks ago` : `${Math.floor(d / 30)} months ago`;
}
