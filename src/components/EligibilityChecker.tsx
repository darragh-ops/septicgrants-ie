"use client";

import { useEffect, useMemo, useState } from "react";
import { GOOGLE_SHEET_WEBHOOK_URL } from "../config";
import { COUNTIES } from "../lib/counties";
import {
  SITUATIONS,
  SYSTEM_NEEDS,
  TIMELINES,
  estimateFor,
  formatEuro,
  isSituation,
  isSystemNeed,
  priorityFor,
  situationLabel,
  systemNeedLabel,
  timelineLabel,
  type SituationId,
  type SystemNeedId,
  type TimelineId,
} from "../lib/estimate";
import { normalizeIrishPhone, parseLeadInput } from "../lib/validate";

type Step = 1 | 2 | 3 | 4 | 5;

export function EligibilityChecker({
  defaultCounty = "",
  privacyHref = "privacy/",
  guideHref = "",
}: {
  defaultCounty?: string;
  privacyHref?: string;
  guideHref?: string;
}) {
  const [step, setStep] = useState<Step>(1);
  const [situation, setSituation] = useState<SituationId | "">("");
  const [county, setCounty] = useState(defaultCounty);
  const [townOrEircode, setTownOrEircode] = useState("");
  const [systemNeed, setSystemNeed] = useState<SystemNeedId | "">("");
  const [timeline, setTimeline] = useState<TimelineId | "">("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");

  const estimate = useMemo(() => {
    if (!situation || !systemNeed) return null;
    return estimateFor(situation, systemNeed);
  }, [situation, systemNeed]);

  useEffect(() => {
    if (step === 1) return;
    document.getElementById("checker")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // The grant estimator can pre-select the matching route and work, and carry the quote into the notes.
  useEffect(() => {
    function onPreset(event: Event) {
      const detail = (event as CustomEvent<{ situation?: string; systemNeed?: string; notes?: string }>).detail ?? {};
      if (detail.situation && isSituation(detail.situation)) setSituation(detail.situation);
      if (detail.systemNeed && isSystemNeed(detail.systemNeed)) setSystemNeed(detail.systemNeed);
      if (detail.notes) setNotes((current) => (current.trim() ? current : detail.notes || ""));
      setStep(1);
      setError("");
    }
    window.addEventListener("sg:preset", onPreset);
    return () => window.removeEventListener("sg:preset", onPreset);
  }, []);

  function next() {
    setError("");
    if (step === 1 && !situation) return setError("Choose the situation that fits best.");
    if (step === 2 && !county) return setError("Choose your county.");
    if (step === 3 && (!systemNeed || !timeline)) return setError("Choose the work needed and a timeline.");
    setStep((current) => (current < 4 ? ((current + 1) as Step) : current));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = parseLeadInput({
      situation,
      county,
      townOrEircode,
      systemNeed,
      timeline,
      fullName,
      phone,
      email,
      notes,
      consent,
      website,
    });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    const estimateNow = estimateFor(parsed.data.situation as SituationId, parsed.data.systemNeed as SystemNeedId);
    const reference = crypto.randomUUID().slice(0, 8).toUpperCase();
    const lead = {
      status: "New",
      priority: priorityFor(parsed.data.situation as SituationId, parsed.data.timeline as TimelineId),
      fullName: parsed.data.fullName,
      phone: normalizeIrishPhone(parsed.data.phone) || parsed.data.phone,
      email: parsed.data.email,
      county: parsed.data.county,
      townOrEircode: parsed.data.townOrEircode,
      qualifyingRoute: situationLabel(parsed.data.situation),
      systemNeed: systemNeedLabel(parsed.data.systemNeed),
      timeline: timelineLabel(parsed.data.timeline),
      estimatedGrant:
        estimateNow.grantPath === "unlikely"
          ? "€0"
          : `${formatEuro(estimateNow.grantLow)} to ${formatEuro(estimateNow.grantHigh)}`,
      notes: parsed.data.notes,
      source: "septicgrants.ie",
      reference,
    };

    setSubmitting(true);
    try {
      const webhook = GOOGLE_SHEET_WEBHOOK_URL.trim();
      if (!webhook) {
        console.info("GOOGLE_SHEET_WEBHOOK_URL is not set. Enquiry kept for local testing:", lead);
      } else {
        const body = new URLSearchParams(lead);
        await fetch(webhook, {
          method: "POST",
          mode: "no-cors",
          headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body,
        });
      }
      setReference(reference);
      setStep(5);
    } catch {
      setError("We could not send your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="checker" aria-labelledby="checker-title">
      <div className="checker-top">
        <div>
          <p className="step-label">Grant route check</p>
          <h2 id="checker-title">
            {step === 5 ? "Enquiry received" : "See which route may fit"}
          </h2>
        </div>
        {step < 5 ? <p>Step {step} of 4</p> : null}
      </div>

      {step < 5 ? (
        <div className="steps" aria-hidden="true">
          {[1, 2, 3, 4].map((item) => (
            <span key={item} className={item <= step ? "on" : ""} />
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="choice-list">
          <p className="note">Which situation is closest to yours?</p>
          {SITUATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`choice ${situation === item.id ? "selected" : ""}`}
              onClick={() => setSituation(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.detail}</span>
            </button>
          ))}
        </div>
      ) : null}

      {step === 2 ? (
        <div>
          <label className="field">
            County
            <select value={county} onChange={(event) => setCounty(event.target.value)}>
              <option value="">Select a county</option>
              {COUNTIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Town or Eircode <span className="fine">(optional)</span>
            <input
              value={townOrEircode}
              onChange={(event) => setTownOrEircode(event.target.value)}
              placeholder="e.g. Letterkenny or F92 AB12"
              autoComplete="postal-code"
            />
          </label>
          <p className="note">
            We use this to match you with engineers and installers who cover your area. We cannot confirm
            grant eligibility from an Eircode alone.
          </p>
        </div>
      ) : null}

      {step === 3 ? (
        <div>
          <p className="note">What does the system need?</p>
          <div className="choice-list">
            {SYSTEM_NEEDS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`choice ${systemNeed === item.id ? "selected" : ""}`}
                onClick={() => setSystemNeed(item.id)}
              >
                <strong>{item.label}</strong>
                <span>
                  Typical Irish range {formatEuro(item.low)} to {formatEuro(item.high)}
                  {item.id === "unsure" || item.id === "replacement" ? "+" : ""}
                </span>
              </button>
            ))}
          </div>
          <p className="note" style={{ marginTop: "0.9rem" }}>
            How soon do you need this dealt with?
          </p>
          <div className="choice-list">
            {TIMELINES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`choice ${timeline === item.id ? "selected" : ""}`}
                onClick={() => setTimeline(item.id)}
              >
                <strong>{item.label}</strong>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 4 && estimate ? (
        <form onSubmit={submit}>
          <p className="note">
            {situation === "epa_notice"
              ? "This looks closest to the National Inspection Plan route. That route needs a failed council inspection and an Advisory Notice. The council decides whether the works qualify."
              : situation === "priority_area"
                ? "This looks closest to a Priority Area for Action or a High Status catchment. Living in the area is not enough. You need a letter of potential eligibility, or written council confirmation."
                : situation === "unsure"
                  ? "We cannot confirm a grant route from an Eircode alone. The checker can still show the usual cost range, and whether a grant would change what you pay if the council later confirms eligibility."
                  : "You chose a private upgrade. A grant is not assumed. If a council later confirms a route, 85% of the approved cost, up to €12,000, could reduce the bill."}
          </p>
          <table className="estimate">
            <tbody>
              <tr>
                <th scope="row">Work</th>
                <td>{estimate.systemLabel}</td>
              </tr>
              <tr>
                <th scope="row">Typical cost range</th>
                <td>
                  {formatEuro(estimate.costLow)} to {formatEuro(estimate.costHigh)}
                  {systemNeed === "replacement" || systemNeed === "unsure" ? "+" : ""}
                </td>
              </tr>
              {estimate.grantPath === "unlikely" ? (
                <>
                  <tr>
                    <th scope="row">Grant assumed</th>
                    <td>€0</td>
                  </tr>
                  <tr>
                    <th scope="row">Estimated homeowner cost</th>
                    <td>
                      {formatEuro(estimate.privateBalanceLow)} to {formatEuro(estimate.privateBalanceHigh)}
                    </td>
                  </tr>
                </>
              ) : (
                <>
                  <tr>
                    <th scope="row">Grant if approved</th>
                    <td>85%, up to €12,000</td>
                  </tr>
                  <tr>
                    <th scope="row">Estimated grant</th>
                    <td>
                      {formatEuro(estimate.grantLow)} to {formatEuro(estimate.grantHigh)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Estimated homeowner balance</th>
                    <td>
                      {formatEuro(estimate.balanceLow)} to {formatEuro(estimate.balanceHigh)}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
          <p className="note">
            The €12,000 cap is reached once the approved cost is about €14,118. Above that, you pay
            everything over the cap. This is a guide. Your council decides the grant and the approved
            cost. Do not start work before the required notice or written approval.
          </p>
          <p>
            If you want local quotes, or help putting the council paperwork in order, you can leave
            your details below. There is no obligation. We only share them with a local contractor if
            you agree.
          </p>

          <label className="field">
            Full name
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" required />
          </label>
          <div className="row-2">
            <label className="field">
              Irish phone number
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                inputMode="tel"
                placeholder="085 123 4567"
                required
              />
            </label>
            <label className="field">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>
          </div>
          <label className="field">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Anything useful: advisory notice date, ponding, well nearby, access for a digger."
            />
          </label>
          <label className="hp">
            Company website
            <input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
          </label>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>
              I agree that septicgrants.ie may contact me about this enquiry, and may share these
              details with a local contractor only with this consent. See the{" "}
              <a href={privacyHref}>privacy notice</a>.
            </span>
          </label>
          <p className="fine">
            Independent guide. Not affiliated with the EPA, the Department of Housing, or any local
            authority. Your council decides the grant.
          </p>
          {error ? <p className="error">{error}</p> : null}
          <div className="actions">
            <button type="button" className="button secondary" onClick={() => setStep(3)}>
              Back
            </button>
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? "Sending…" : "Request a fair local quote"}
            </button>
          </div>
        </form>
      ) : null}

      {step === 5 ? (
        <div className="confirm">
          <p>
            Thank you. Your reference is <strong>{reference}</strong>.
          </p>
          <p>What happens next:</p>
          <ol>
            <li>We review your county, grant route, and how urgent the work is.</li>
            <li>A coordinator contacts you on the phone number or email you gave.</li>
            <li>If you want to proceed, we introduce a local engineer or installer for a site assessment.</li>
            <li>Any grant application stays with your City or County Council. We do not award grants.</li>
          </ol>
          {guideHref ? (
            <div className="confirm-guide">
              <p>
                <strong>While you wait:</strong> the free 2027 homeowner checklist covers the five mistakes that cost
                people their grant, the council forms, and a 3-contractor quote worksheet.
              </p>
              <a className="button" href={guideHref} download>
                Download the 5-mistakes PDF
              </a>
            </div>
          ) : null}
        </div>
      ) : null}

      {step < 4 ? (
        <>
          {error ? <p className="error">{error}</p> : null}
          <div className="actions">
            {step > 1 ? (
              <button type="button" className="button secondary" onClick={() => setStep((current) => (current - 1) as Step)}>
                Back
              </button>
            ) : (
              <span />
            )}
            <button type="button" className="button" onClick={next}>
              Continue
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
