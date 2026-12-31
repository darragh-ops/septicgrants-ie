import { isCounty } from "./counties";
import { isSituation, isSystemNeed, isTimeline } from "./estimate";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EIRCODE_RE = /\b[AC-FHKNPRTV-Y]\d{2}\s?[AC-FHKNPRTV-Y0-9]{4}\b/i;

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function normalizeIrishPhone(input: string): string | null {
  let value = input.trim().replace(/[\s()-]/g, "");
  if (value.startsWith("+353")) value = `0${value.slice(4)}`;
  else if (value.startsWith("00353")) value = `0${value.slice(5)}`;
  else if (value.startsWith("353") && value.length >= 11) value = `0${value.slice(3)}`;
  if (!/^0\d{8,9}$/.test(value)) return null;
  return value;
}

export function isEmail(value: string): boolean {
  return value.length <= 120 && EMAIL_RE.test(value);
}

export function normalizePlace(value: string): string {
  const trimmed = cleanText(value, 80);
  const eircode = trimmed.toUpperCase().match(EIRCODE_RE);
  if (eircode && trimmed.replace(/\s+/g, "").length <= 8) {
    const compact = eircode[0].replace(/\s+/g, "").toUpperCase();
    return `${compact.slice(0, 3)} ${compact.slice(3)}`;
  }
  return trimmed;
}

export type LeadInput = {
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  county: string;
  townOrEircode: string;
  situation: string;
  systemNeed: string;
  timeline: string;
  consent: boolean;
  website: string;
};

export function parseLeadInput(body: unknown): { ok: true; data: LeadInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const raw = body as Record<string, unknown>;
  const data: LeadInput = {
    fullName: cleanText(raw.fullName, 80),
    phone: cleanText(raw.phone, 30),
    email: cleanText(raw.email, 120).toLowerCase(),
    notes: cleanText(raw.notes, 1000),
    county: cleanText(raw.county, 40),
    townOrEircode: normalizePlace(typeof raw.townOrEircode === "string" ? raw.townOrEircode : ""),
    situation: cleanText(raw.situation, 40),
    systemNeed: cleanText(raw.systemNeed, 40),
    timeline: cleanText(raw.timeline, 40),
    consent: raw.consent === true,
    website: cleanText(raw.website, 120),
  };

  if (data.website) return { ok: false, error: "Unable to submit this enquiry." };
  if (data.fullName.length < 2) return { ok: false, error: "Enter your full name." };
  if (!normalizeIrishPhone(data.phone)) return { ok: false, error: "Enter a valid Irish phone number." };
  if (!isEmail(data.email)) return { ok: false, error: "Enter a valid email address." };
  if (!isCounty(data.county)) return { ok: false, error: "Choose a county." };
  if (!isSituation(data.situation)) return { ok: false, error: "Choose your situation." };
  if (!isSystemNeed(data.systemNeed)) return { ok: false, error: "Choose what work is needed." };
  if (!isTimeline(data.timeline)) return { ok: false, error: "Choose a timeline." };
  if (!data.consent) return { ok: false, error: "Please confirm you agree to be contacted about this enquiry." };
  return { ok: true, data };
}
