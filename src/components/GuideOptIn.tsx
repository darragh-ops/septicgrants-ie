import { useId, useState, type FormEvent } from "react";
import { COUNTIES } from "../lib/counties";
import { GUIDE_PDF_PATH, GUIDE_PDF_TITLE, guideDownloadFields, postToSheet } from "../lib/lead";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
