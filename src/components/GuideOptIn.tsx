import { useId, useState, type FormEvent } from "react";
import { COUNTIES } from "../lib/counties";
import { GUIDE_PDF_PATH, GUIDE_PDF_TITLE, guideDownloadFields, postToSheet } from "../lib/lead";
import { normalizeIrishPhone, normalizePlace } from "../lib/validate";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const STEP2_SITUATIONS = [
  { id: "epa_notice", label: "Failed inspection / Advisory Notice" },
  { id: "afa", label: "Areas for Action letter" },
  { id: "bluedot", label: "Blue Dot catchment" },
  { id: "unsure", label: "Not sure yet" },
] as const;

type Step2Id = (typeof STEP2_SITUATIONS)[number]["id"];

const STEP2_ROUTE: Record<Step2Id, string> = {
  epa_notice: "Failed inspection / Advisory Notice",
  afa: "Areas for Action letter",
  bluedot: "Blue Dot catchment",
  unsure: "Not sure yet",
};

export function GuideOptIn({ base, sourcePage, defaultCounty = "" }: { base: string; sourcePage: string; defaultCounty?: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [county, setCounty] = useState(defaultCounty);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const href = base + GUIDE_PDF_PATH;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!EMAIL.test(email.trim())) return setError("Please enter a valid email address.");
    if (website) return setStatus("done");
    setStatus("sending");
    try {
      await postToSheet(guideDownloadFields({ email: email.trim(), county, sourcePage }));
    } catch {
      // The guide is free either way. Unlock it even if logging fails.
    }
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="optin-done" aria-live="polite">
        <p className="optin-kicker">Your checklist is ready</p>
        <a className="optin-download" href={href} download>
          Download the PDF
        </a>
        <p className="optin-small">{GUIDE_PDF_TITLE}. 5 pages, with the 3-contractor quote worksheet on the last page.</p>
        <p className="optin-small">
          <a href={href} target="_blank" rel="noopener">Or open it in a new tab</a>
        </p>
        <StepTwoQuote email={email.trim()} county={county} sourcePage={sourcePage} privacyHref={base + "privacy/"} />
      </div>
    );
  }

  return (
    <form className="optin-form" onSubmit={submit} noValidate>
      <div className="optin-fields">
        <label className="field" htmlFor={id + "-email"}>
          Email address
          <input
            id={id + "-email"}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="you@example.ie"
          />
        </label>
        <label className="field" htmlFor={id + "-county"}>
          <span>
            County <span className="fine">(optional)</span>
          </span>
          <select id={id + "-county"} value={county} onChange={(event) => setCounty(event.target.value)}>
            <option value="">Choose if you like</option>
            {COUNTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="hp">
        Company website
        <input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Preparing…" : "Get the free PDF"}
      </button>
      <p className="optin-small">
        The download opens straight away. We log your email and county so we know who asked for the guide. It is
        never passed to contractors.
      </p>
    </form>
  );
}

function StepTwoQuote({
  email,
  county,
  sourcePage,
  privacyHref,
}: {
  email: string;
  county: string;
  sourcePage: string;
  privacyHref: string;
}) {
  const id = useId();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("");
  const [situation, setSituation] = useState<Step2Id | "">("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (website) return;
    if (fullName.trim().length < 2) return setError("Enter your full name.");
    if (!normalizeIrishPhone(phone)) return setError("Enter a valid Irish phone number.");
    if (town.trim().length < 2) return setError("Enter your town or Eircode.");
    if (!situation) return setError("Choose the situation that fits best.");
    if (!consent) return setError("Please tick the box if you want your details passed to one local contractor.");

    const ref = crypto.randomUUID().slice(0, 8).toUpperCase();
    const route = STEP2_ROUTE[situation];
    const lead = {
      leadType: "contractor_enquiry",
      status: "New",
      priority: situation === "epa_notice" ? "high" : situation === "unsure" ? "standard" : "medium",
      fullName: fullName.trim(),
      phone: normalizeIrishPhone(phone) || phone.trim(),
      email,
      county,
      townOrEircode: normalizePlace(town),
      qualifyingRoute: route,
      systemNeed: "",
      timeline: "",
      estimatedGrant: "",
      notes:
        "Optional quote request after the 5 mistakes PDF (" +
        sourcePage +
        "). Situation: " +
        route +
        ". Consent: yes — pass my details to one vetted local contractor.",
      source: "septicgrants.ie (post-guide)",
      reference: ref,
    };

    setStatus("sending");
    try {
      await postToSheet(lead);
      setReference(ref);
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("We could not send your enquiry. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="step2" aria-live="polite">
        <p className="step2-kicker">Optional step 2</p>
        <h3>Thank you. We have your quote request.</h3>
        <p>
          Your reference is <strong>{reference}</strong>. We will introduce you to one vetted local site assessor or
          contractor. There is no obligation.
        </p>
      </div>
    );
  }

  return (
    <form className="step2" onSubmit={submit} noValidate>
      <p className="step2-kicker">A local introduction, if you want one</p>
      <h3>Want us to put you in touch with a reputable local contractor so you don&apos;t get overcharged?</h3>
      <p>
        Add your name, phone number, and town/Eircode below and we&apos;ll introduce you to one vetted local
        site assessor or contractor who can give you a clear written quote. Free, and no obligation.
      </p>
      <p className="step2-kept">
        We will use the email you already entered{email ? <> (<strong>{email}</strong>)</> : null}
        {county ? <> and county <strong>{county}</strong></> : null}.
      </p>
      <label className="field" htmlFor={id + "-name"}>
        Full name
        <input id={id + "-name"} value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
      </label>
      <div className="step2-row">
        <label className="field" htmlFor={id + "-phone"}>
          Irish mobile
          <input
            id={id + "-phone"}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            inputMode="tel"
            placeholder="085 123 4567"
          />
        </label>
        <label className="field" htmlFor={id + "-town"}>
          Town / Eircode
          <input
            id={id + "-town"}
            value={town}
            onChange={(event) => setTown(event.target.value)}
            autoComplete="postal-code"
            placeholder="e.g. Letterkenny or F92 AB12"
          />
        </label>
      </div>
      <label className="field" htmlFor={id + "-situation"}>
        Scheme / situation
        <select id={id + "-situation"} value={situation} onChange={(event) => setSituation(event.target.value as Step2Id | "")}>
          <option value="">Choose one</option>
          {STEP2_SITUATIONS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="hp">
        Company website
        <input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent step2-consent">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
        <span>
          Yes — pass my details to one vetted local contractor so they can contact me about a quote.{" "}
          <a href={privacyHref}>Privacy</a>
        </span>
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="button secondary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Ask for one local quote"}
      </button>
    </form>
  );
}
