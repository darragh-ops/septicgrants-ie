import { GOOGLE_SHEET_WEBHOOK_URL } from "../config";

export const GUIDE_PDF_PATH = "guides/5-mistakes-septic-tank-grants-ireland-2027.pdf";
export const GUIDE_PDF_TITLE = "5 Costly Mistakes Irish Homeowners Make With Septic Tank Grants (2027 PDF)";

/**
 * Posts form fields to the live Google Apps Script web app.
 * Fields are form-encoded so the deployed script reads them from e.parameter,
 * the same way it reads eligibility enquiries.
 */
export async function postToSheet(fields: Record<string, string>): Promise<void> {
  const webhook = GOOGLE_SHEET_WEBHOOK_URL.trim();
  if (!webhook) {
    console.info("GOOGLE_SHEET_WEBHOOK_URL is not set. Kept for local testing:", fields);
    return;
  }
  await fetch(webhook, {
    method: "POST",
    mode: "no-cors",
    headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: new URLSearchParams(fields),
  });
}

/**
 * Guide download payload. leadType, email, county and sourcePage are the new fields.
 * status, qualifyingRoute, notes and source are filled too, so the row reads clearly
 * in the existing sheet columns even before the Apps Script is redeployed.
 */
export function guideDownloadFields(input: { email: string; county: string; sourcePage: string }): Record<string, string> {
  return {
    leadType: "guide_download",
    email: input.email,
    county: input.county,
    sourcePage: input.sourcePage,
    status: "Guide download",
    priority: "",
    fullName: "",
    phone: "",
    townOrEircode: "",
    qualifyingRoute: "PDF guide: 5 costly mistakes (not a contractor enquiry)",
    systemNeed: "",
    timeline: "",
    estimatedGrant: "",
    notes: "Downloaded the 5 mistakes PDF from " + input.sourcePage + ". Do not pass to contractors.",
    source: "septicgrants.ie (guide_download)",
    submittedAt: new Date().toISOString(),
  };
}
