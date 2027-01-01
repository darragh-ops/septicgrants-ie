import { useMemo, useState } from "react";
import { formatEuro } from "../lib/estimate";

const RATE = 0.85;
const CAP = 12000;

const WORKS = [
  {
    id: "repair",
    label: "Septic tank repair or upgrade",
    start: 4000,
    hint: "Repairs vary widely. Price it after a site visit.",
  },
  {
    id: "replacement",
    label: "Full septic tank replacement",
    start: 10000,
    hint: "Published Irish guide prices: roughly €7,000 to €14,000, more on difficult sites.",
  },
  {
    id: "percolation",
    label: "New percolation area or polishing filter",
    start: 6500,
    hint: "Often needed when the tank is sound but the ground is not treating the water.",
  },
  {
    id: "secondary",
    label: "Secondary treatment system and percolation",
    start: 13500,
    hint: "Usually where a site assessment shows slow ground or a high water table.",
  },
] as const;

const SCHEMES = [
  { id: "nip", label: "National Inspection Plan", detail: "Failed inspection and Advisory Notice", min: 0 },
  { id: "afa", label: "Areas for Action", detail: "Letter of potential eligibility", min: 750 },
  { id: "hsoca", label: "Blue Dot (HSOCA)", detail: "High-status catchment", min: 750 },
] as const;

type WorkId = (typeof WORKS)[number]["id"];
type SchemeId = (typeof SCHEMES)[number]["id"];

export function GrantEstimator({ costGuideHref }: { costGuideHref: string }) {
  const [work, setWork] = useState<WorkId>("replacement");
  const [scheme, setScheme] = useState<SchemeId>("nip");
  const [quote, setQuote] = useState<number>(10000);

  const result = useMemo(() => {
    const chosen = SCHEMES.find((item) => item.id === scheme)!;
    const belowMin = chosen.min > 0 && quote < chosen.min;
    const grant = belowMin ? 0 : Math.min(Math.round(quote * RATE), CAP);
    return { grant, pay: quote - grant, capped: !belowMin && quote * RATE > CAP, belowMin, min: chosen.min };
  }, [quote, scheme]);

  const chosenWork = WORKS.find((item) => item.id === work)!;
  const chosenScheme = SCHEMES.find((item) => item.id === scheme)!;

  function bridgeToChecker() {
    const situation = scheme === "nip" ? "epa_notice" : "priority_area";
    const systemNeed =
      work === "replacement" ? "replacement" : work === "percolation" ? "percolation" : work === "secondary" ? "biotreatment" : "unsure";
    const notes =
      "From the grant estimator: " +
      chosenWork.label +
      ", contractor quote about " +
      formatEuro(quote) +
      ", " +
      chosenScheme.label +
      " (" +
      chosenScheme.detail +
      "). Estimated grant " +
      formatEuro(result.grant) +
      ", estimated out-of-pocket " +
      formatEuro(result.pay) +
      ".";
    window.dispatchEvent(
      new CustomEvent("sg:preset", {
        detail: { situation, systemNeed, notes },
      }),
    );
    const checker = document.getElementById("checker");
    checker?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (checker) history.replaceState(null, "", "#checker");
  }

  return (
    <div className="est">
      <div className="est-inputs">
        <fieldset>
          <legend>1. The likely work</legend>
          <div className="est-options">
            {WORKS.map((item) => (
              <label key={item.id} className={"est-option" + (work === item.id ? " on" : "")}>
                <input
                  type="radio"
                  name="est-work"
                  checked={work === item.id}
                  onChange={() => {
                    setWork(item.id);
                    setQuote(item.start);
                  }}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <p className="est-hint">{chosenWork.hint}</p>
        </fieldset>

        <fieldset>
          <legend>2. Your contractor quote</legend>
          <div className="est-slider">
            <input
              type="range"
              min={2000}
              max={20000}
              step={250}
              value={quote}
              onChange={(event) => setQuote(Number(event.target.value))}
              aria-label="Estimated contractor quote"
            />
            <output>{formatEuro(quote)}</output>
          </div>
          <p className="est-hint">The starting figure is only a placeholder. Move it to match a written quote.</p>
        </fieldset>

        <fieldset>
          <legend>3. The scheme that may apply</legend>
          <div className="est-options est-options--3">
            {SCHEMES.map((item) => (
              <label key={item.id} className={"est-option" + (scheme === item.id ? " on" : "")}>
                <input type="radio" name="est-scheme" checked={scheme === item.id} onChange={() => setScheme(item.id)} />
                <span>
                  {item.label}
                  <small>{item.detail}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="est-result" aria-live="polite">
        <p className="est-kicker">Your estimate</p>
        <dl>
          <div>
            <dt>Estimated total job cost</dt>
            <dd>{formatEuro(quote)}</dd>
          </div>
          <div>
            <dt>Grant at 85%, capped at €12,000</dt>
            <dd className="est-grant">{formatEuro(result.grant)}</dd>
          </div>
          <div className="est-pay">
            <dt>Estimated out-of-pocket cost</dt>
            <dd>{formatEuro(result.pay)}</dd>
          </div>
        </dl>
        <p className="est-note">
          {result.belowMin
            ? `This scheme has a minimum spend of ${formatEuro(result.min)}, so a job this size would not qualify.`
            : result.capped
              ? "The grant stops at €12,000. That cap is reached at about €14,118 of approved cost."
              : scheme === "nip"
                ? "The National Inspection Plan route has no minimum spend."
                : "Areas for Action and Blue Dot (HSOCA) have a €750 minimum spend."}{" "}
          The council pays on the approved cost, which can be lower than your quote, and only after the work is finished.
        </p>
        <p className="est-note">Nothing you select here is sent anywhere.</p>
        <p className="est-link">
          <a href={costGuideHref}>Read the full Irish replacement cost guide →</a>
        </p>
        <p className="est-link est-bridge">
          <button type="button" className="est-bridge-btn" onClick={bridgeToChecker}>
            Want a written quote from one local contractor for this job? →
          </button>
        </p>
      </div>
    </div>
  );
}
