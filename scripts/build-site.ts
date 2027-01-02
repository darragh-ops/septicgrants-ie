import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { COUNTIES, COUNTY_COUNCILS, COUNTY_NOTES, countySlug } from "../src/lib/counties";
import { FAQS } from "../src/lib/faq";
import { loadGuides, type Guide } from "./guides";
import { COUNTY_INSPECTIONS, EPA_2025_REPORT_URL } from "../src/lib/county-inspections";
import type { County } from "../src/lib/counties";

const dist = "dist";
const site = "https://septicgrants.ie";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function prefix(depth: number): string {
  return depth === 0 ? "" : "../".repeat(depth);
}

function layout(options: {
  depth: number;
  title: string;
  description: string;
  canonical: string;
  body: string;
  jsonLd?: string | string[];
  ogType?: "website" | "article";
}): string {
  const p = prefix(options.depth);
  const pdfFloatHref = options.body.includes('id="guide"') ? "#guide" : `${p}#guide`;
  return `<!DOCTYPE html>
<html lang="en-IE">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(options.title)}</title>
  <meta name="description" content="${escapeHtml(options.description)}">
  <link rel="canonical" href="${escapeHtml(options.canonical)}">
  <link rel="icon" href="${p}icon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${p}assets/site.css">
  <meta property="og:title" content="${escapeHtml(options.title)}">
  <meta property="og:description" content="${escapeHtml(options.description)}">
  <meta property="og:url" content="${escapeHtml(options.canonical)}">
  <meta property="og:type" content="${options.ogType ?? "website"}">
  <meta property="og:locale" content="en_IE">
  <meta property="og:site_name" content="septicgrants.ie">
  <meta property="og:image" content="${site}/og.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${(Array.isArray(options.jsonLd) ? options.jsonLd : options.jsonLd ? [options.jsonLd] : [])
    .map((block) => `<script type="application/ld+json">${block}</script>`)
    .join("\n  ")}
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${p || "./"}">
        <strong>septicgrants.ie <svg class="irish-flag" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12" width="18" height="12" style="width:18px;height:12px;max-width:18px;max-height:12px;box-sizing:border-box;display:inline-block;vertical-align:middle;border-radius:2px;flex-shrink:0;margin-left:0.45em;border:1px solid rgba(16,35,37,0.16)" aria-hidden="true" focusable="false"><rect width="6" height="12" fill="#169B62"/><rect x="6" width="6" height="12" fill="#FFFFFF"/><rect x="12" width="6" height="12" fill="#FF883E"/></svg></strong>
        <span>A plain guide to septic tank grants in Ireland</span>
      </a>
      <nav class="site-nav" aria-label="Site">
        <a href="${p}#schemes">Grant schemes</a>
        <a href="${p}#estimator">Cost estimator</a>
        <a href="${p}guides/">Guides</a>
        <a href="${p}#counties">Counties</a>
        <a class="nav-quiet" href="${p}#checker">Check eligibility</a>
      </nav>
    </div>
  </header>
  ${options.body}
  <footer class="site-footer">
    <div class="wrap">
      <p>Independent Irish guide &amp; installer matching. Not affiliated with the EPA, the Department of Housing, or any local authority. Your council decides the grant.</p>
      <p>Grant figures follow the Department of Housing, Local Government and Heritage terms for 2026, and the EPA inspection pages. Estimates here are a guide only. They are not a grant offer, a site assessment, or a quotation.</p>
      <p class="photo-credits">Photographs: thatched cottage in County Wicklow by Ridiculopathy (Wikimedia Commons, CC0); drain-field trenches by <a href="https://www.flickr.com/photos/cifraser/8587275723/" rel="noopener">cifraser1</a> (Flickr, <a href="https://creativecommons.org/licenses/by/2.0/" rel="noopener">CC BY 2.0</a>); survey level and field technician by <a href="https://commons.wikimedia.org/wiki/File:Survey_level_and_field_technician.jpg" rel="noopener">Cvstr</a> (Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>). Cropped.</p>
      <p><a href="${p}privacy/">Privacy</a> · <a href="${p}guides/">Guides</a> · <a href="${p}guides/5-mistakes-septic-tank-grants-ireland-2027.pdf">Free 2027 checklist (PDF)</a> · <a href="${p}#faq">Questions</a> · <a href="${p}counties/donegal/">County Donegal</a> · <a href="tel:+353862416230">Call 086 241 6230</a> · <a href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">WhatsApp (+353 86 241 6230)</a></p>
    </div>
  </footer>
<aside class="pdf-float" id="pdf-float" data-target="guide" data-key="septicgrants-ie-pdf-bar-dismissed" aria-label="Free PDF guide" aria-hidden="true" inert>
    <span class="pdf-float-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>FREE PDF</span>
    <p class="pdf-float-text">5 costly mistakes Irish homeowners make with septic tank grants</p>
    <a class="pdf-float-cta" href="${pdfFloatHref}">Get the free PDF</a>
    <button type="button" class="pdf-float-close" aria-label="Dismiss banner"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </aside>
  <script>
  (function () {
    var bar = document.getElementById("pdf-float");
    if (!bar) return;
    var key = bar.getAttribute("data-key");
    var dismissed = false;
    try { dismissed = sessionStorage.getItem(key) === "1"; } catch (e) {}
    var target = document.getElementById(bar.getAttribute("data-target"));
    var cardInView = false;
    function update() {
      var show = !dismissed && window.scrollY >= 420 && !cardInView;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      if (show) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if (target && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        cardInView = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0 }).observe(target);
    }
    bar.querySelector(".pdf-float-close").addEventListener("click", function () {
      dismissed = true;
      try { sessionStorage.setItem(key, "1"); } catch (e) {}
      update();
    });
    bar.querySelector(".pdf-float-cta").addEventListener("click", function (event) {
      if (!target) return;
      event.preventDefault();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#" + target.id);
      var input = target.querySelector('input[type="email"]');
      if (input && !input.value) {
        var focusIt = function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } };
        if (reduce) focusIt(); else window.setTimeout(focusIt, 700);
      }
    });
    update();
  })();
  </script>
  <script type="module" src="${p}assets/checker.js"></script>
</body>
</html>
`;
}

function checkerMount(depth: number, county = ""): string {
  const p = prefix(depth);
  return `<div id="checker" data-county="${escapeHtml(county)}" data-privacy-href="${p}privacy/" data-guide-href="${p}guides/5-mistakes-septic-tank-grants-ireland-2027.pdf"></div><div class="direct-contact"><p><strong>Prefer to talk or send a photo of your council letter?</strong> Call <a href="tel:+353862416230">086 241 6230</a> or <a class="whatsapp-link" href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">message us on WhatsApp (+353 86 241 6230)</a>.</p></div>`;
}

const extIcon = `<svg class="src-ext" viewBox="0 0 16 16" width="12" height="12" style="width:12px;height:12px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 3.5H3.5v9h9v-3"/><path d="M9.5 3.5h3v3"/><path d="M12.5 3.5L7.5 8.5"/></svg>`;

function whatHappensNext(): string {
  const steps: [string, string][] = [
    ["We review your county and letter (within 24 hours)", "We check your grant route, county council requirements, and job type so nothing gets missed."],
    ["We confirm one vetted local specialist is available", "We contact one tax-cleared site assessor or NSAI-certified installer covering your county to confirm capacity."],
    ["You get one clear written quote, zero spam", "That single local contractor reaches out directly with an itemised written quote. Your details are never sold to a list of callers."],
  ];
  return `<div class="happen" id="what-happens-next">
          <p class="eyebrow">What happens after you submit</p>
          <h3>From your details to one written quote, in three steps</h3>
          <ol class="happen-steps">
            ${steps.map(([t, d], i) => `<li class="happen-step"><span class="happen-num" aria-hidden="true">${i + 1}</span><div><strong>Step ${i + 1}: ${t}</strong><p>${d}</p></div></li>`).join("\n            ")}
          </ol>
        </div>`;
}

function officialSources(): string {
  const links: [string, string][] = [
    ["https://www.gov.ie/en/department-of-housing-local-government-and-heritage/publications/domestic-waste-water-treatment-systems-septic-tanks/", "gov.ie: Domestic waste water treatment systems (septic tanks)"],
    ["https://assets.gov.ie/static/documents/09fe3ad4/Domestic_Wastewater_Treatment_Systems_Grant_-_NIP__-_T_and_C_2026_EV.pdf", "Department of Housing: 2026 grant terms and conditions (PDF)"],
    ["https://www.epa.ie/publications/compliance--enforcement/waste-water/2021_CodeofPractice_Web.pdf", "EPA Code of Practice for Domestic Waste Water Treatment Systems (PDF)"],
    ["https://www.citizensinformation.ie/en/housing/water-and-coasts/domestic-wastewater-treatment/", "Citizens Information: septic tank grants and registration"],
    ["https://www.donegalcoco.ie/en/services/environment/pollution-control/septic-tank-grants-information/", "Donegal County Council: septic tank grants"],
    ["https://www.galway.ie/en/environment/pollution-control/septic-tanks", "Galway County Council: septic tanks"],
    ["https://www.wicklow.ie/Living/Services/Environment/Septic-Tanks", "Wicklow County Council: septic tanks"],
  ];
  return `<div class="sources-strip" id="official-sources">
          <div class="sources-head">
            <p class="eyebrow">Primary sources</p>
            <h3>Verified against official Irish sources</h3>
            <p>Grant amounts, scheme rules and technical standards on this site are checked against the official pages below. Each link opens in a new tab.</p>
          </div>
          <ul class="source-pills">
            ${links.map(([href, label]) => `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${label}${extIcon}</a></li>`).join("\n            ")}
          </ul>
        </div>`;
}

function coveragePanel(): string {
  const roles: [string, string, string][] = [
    ["1", "County-panel Site Suitability Assessors", "EPA 2021 T-tests, percolation testing and the site characterisation report your council asks for."],
    ["2", "NSAI &amp; SR66 Certified System Installers", "Septic tank and treatment system replacement or upgrade, installed to the certified standard for grant sign-off."],
    ["3", "Registered Percolation &amp; Groundworks Crews", "Percolation areas, polishing filters and the groundworks that go with a compliant system."],
  ];
  const regions: [string, string[]][] = [
    ["West &amp; Northwest", ["Donegal", "Mayo", "Galway", "Sligo", "Leitrim", "Roscommon", "Clare"]],
    ["East &amp; Midlands", ["Dublin", "Wicklow", "Kildare", "Meath", "Louth", "Wexford", "Carlow", "Kilkenny", "Laois", "Offaly", "Westmeath", "Longford", "Cavan", "Monaghan"]],
    ["South &amp; Southwest", ["Cork", "Kerry", "Limerick", "Waterford", "Tipperary"]],
  ];
  return `<div class="coverage" id="who-we-match">
          <p class="eyebrow">Coverage</p>
          <h3>Who we match across Ireland</h3>
          <p class="coverage-intro">Depending on your job, we reach out to one of three kinds of local specialist, in every county in the Republic.</p>
          <ol class="role-grid">
            ${roles.map(([n, t, d]) => `<li class="role-card"><span class="role-num" aria-hidden="true">${n}</span><strong>${t}</strong><p>${d}</p></li>`).join("\n            ")}
          </ol>
          <div class="region-grid">
            ${regions.map(([name, list]) => `<div class="region"><p class="region-name">${name}</p><ul class="county-pills">${list.map((c) => `<li><a href="counties/${c.toLowerCase()}/">${c}</a></li>`).join("")}</ul></div>`).join("\n            ")}
          </div>
          <p class="coverage-note">Pick your county to see its 2025 council inspection figures and local grant notes.</p>
        </div>`;
}

function notice(): string {
  return `<p class="notice"><span class="wrap" style="display:block">Independent Irish guide &amp; installer matching. Not affiliated with the EPA, the Department of Housing, or any local authority. Your council decides the grant.</span></p>`;
}

function homePage(): string {
  const orgJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site}/#organization`,
    name: "septicgrants.ie",
    url: `${site}/`,
    logo: `${site}/icon.svg`,
    description:
      "Independent Irish guide to septic tank grants (domestic waste water treatment system grants): the three 2026 routes, costs and county information, with installer matching.",
    telephone: "+353 86 241 6230",
    areaServed: { "@type": "Country", name: "Ireland" },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+353 86 241 6230",
      contactType: "customer service",
      areaServed: "IE",
      availableLanguage: ["en"],
    },
  });
  const websiteJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site}/#website`,
    name: "septicgrants.ie",
    url: `${site}/`,
    inLanguage: "en-IE",
    publisher: { "@id": `${site}/#organization` },
  });
  const faqJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });

  const counties = COUNTIES.map(
    (county) => `<li><a href="counties/${countySlug(county)}/">${escapeHtml(county)}</a></li>`,
  ).join("");

  const faqs = FAQS.map(
    (item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`,
  ).join("");

  const topCounties: County[] = ["Donegal", "Cork", "Galway", "Mayo", "Wexford"];
  const countyCards = topCounties
    .map((county) => {
      const rows = COUNTY_INSPECTIONS[county]
        .map((row) => `<li>${escapeHtml(row.authority)}: ${row.completed} inspections, ${row.failureRate} failed</li>`)
        .join("");
      return `<li><a href="counties/${countySlug(county)}/"><strong>County ${escapeHtml(county)}</strong></a><ul>${rows}</ul></li>`;
    })
    .join("");

  const body = `
  <main class="home">
    <section class="ed-hero">
      <div class="wrap ed-hero-grid">
        <div class="ed-hero-copy">
          <p class="eyebrow">Independent Irish septic grant guide · Updated January 2027</p>
          <h1>How Ireland’s €12,000 septic tank grant actually works, and how you can get a fair price</h1>
          <p class="lede">If your council approves a grant, it pays 85% of the approved cost of repairing or replacing your septic tank, up to €12,000. The same rate and cap apply on all three schemes: after a failed council inspection, in an Area for Action, or in a high-status Blue Dot catchment.</p>
          <p class="lede">A faulty tank does not qualify on its own, and work started too early is not covered. This guide explains which scheme fits, what the work usually costs, and what you would pay yourself.</p>
          <ul class="jump">
            <li><a href="#estimator">Estimate your grant</a></li>
            <li><a href="#checker">Get a local contractor quote</a></li>
            <li><a href="#guide">Free 5-mistakes PDF</a></li>
            <li><a href="#schemes">Compare the 3 schemes</a></li>
            <li><a href="guides/">Read the 2027 guides</a></li>
          </ul>
          <p class="ed-fine">Written from the Department of Housing’s scheme terms, the EPA’s 2025 inspection report and published Irish contractor prices. Not affiliated with the EPA, the Department or any council.</p>
        </div>
        <figure class="ed-hero-photo">
          <img src="images/irish-rural-home-hero.jpg" alt="Thatched, whitewashed cottage on a grassy hillside in County Wicklow, Ireland" width="1600" height="1200" fetchpriority="high">
          <figcaption>Many rural homes in Ireland treat their own wastewater. The grant, where it applies, is for repair or replacement after the council confirms eligibility.</figcaption>
        </figure>
      </div>
    </section>

    <section class="section" id="estimator">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">1 · Estimator</p>
          <h2>What the 85% grant would cover, and what you would pay</h2>
          <p class="lede">Pick the likely work, move the slider to your quote, and choose the scheme that may apply. Nothing you select here is sent anywhere.</p>
        </div>
        <div id="grant-estimator" data-cost-guide="guides/septic-tank-replacement-cost-ireland/">
          <noscript><p>If approved works cost €10,000, 85% is €8,500 and you pay €1,500. The grant stops at €12,000, which is reached at about €14,118 of approved cost.</p></noscript>
        </div>
      </div>
    </section>

    <section class="section convert" id="next-step">
      <div class="wrap">
        <div class="section-head convert-head">
          <p class="eyebrow">Next step</p>
          <h2>Two clear ways to get a fair local price</h2>
          <p class="lede">People lose thousands on septic work in two familiar ways: an inflated quote, or work the council later rejects because it was not done to the grant rules. A written quote from one contractor who knows the paperwork is the simplest way to avoid both.</p>
        </div>
        <div class="vetting" id="vetting-standards">
          <p class="eyebrow">Who we work with</p>
          <h3>Who we put you in touch with: our contractor vetting standards</h3>
          <p class="vetting-intro">When you request an introduction, we only reach out to local Irish site assessors and wastewater installers who meet the standards county councils require to approve your grant.</p>
          <ul class="vetting-grid" style="list-style:none;padding-left:0">
            <li class="vetting-badge">
              <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15.5h4"/></svg></span>
              <div><strong>Revenue eTax Clearance</strong><p>Current Tax Clearance Access Number required by every Irish county council before releasing grant funds.</p></div>
            </li>
            <li class="vetting-badge">
              <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 6.5C10.5 5.3 8.4 4.8 5 5v13c3.4-.2 5.5.3 7 1.5 1.5-1.2 3.6-1.7 7-1.5V5c-3.4-.2-5.5.3-7 1.5z"/><path d="M12 6.5v13"/></svg></span>
              <div><strong>EPA 2021 Code of Practice</strong><p>Site suitability assessments and percolation designs carried out to the current EPA standard.</p></div>
            </li>
            <li class="vetting-badge">
              <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg></span>
              <div><strong>NSAI &amp; SR66 Certified Systems</strong><p>Wastewater treatment units and percolation materials certified for Irish local authority sign-off.</p></div>
            </li>
            <li class="vetting-badge">
              <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg></span>
              <div><strong>Insured Local Irish Crews</strong><p>Public liability insured contractors operating in your county, not national call centres or unverified middlemen.</p></div>
            </li>
          </ul>
          <p class="vetting-note">Independent Irish grant guide and matching service. Not affiliated with any county council, the EPA, or Revenue.</p>
        </div>
        <div class="trust-grid">
          <div class="trust-card">
            <h3>Why a local introduction helps</h3>
            <p>We put you in touch with one reputable local contractor, so you can compare a clear written quote before any work starts. Your council still decides the grant. We do not award grants.</p>
          </div>
          <div class="trust-card trust-card--note">
            <h3>Why timing matters</h3>
            <p>Council Advisory Notices carry strict remediation deadlines, and starting work before council confirmation can forfeit up to €12,000 in grant support. Qualified site assessors and installers also book out weeks ahead in rural counties.</p>
          </div>
        </div>
        <div class="fit-grid">
          <div class="fit-card fit-yes">
            <h3>Who this is for</h3>
            <p>Homeowners with a council Advisory Notice, homes in Areas for Action or Blue Dot catchments, or anyone needing a compliant percolation or system replacement quote at fair local rates.</p>
          </div>
          <div class="fit-card fit-no">
            <h3>Who this is not for</h3>
            <p>Anyone looking for a quick non-compliant patch-up, or just a routine €150 to €250 tank empty. Emptying alone is not grant-eligible.</p>
          </div>
        </div>
        ${whatHappensNext()}
        ${officialSources()}
        ${coveragePanel()}
        <div class="choice-heads">
          <p><strong>If you want a written quote:</strong> get matched with one reputable local contractor, with upfront written pricing so you don&rsquo;t get overcharged.</p>
          <p><strong>If you are still researching:</strong> get the free 5-mistakes PDF unlocked instantly with just your email. No phone number is needed for the guide.</p>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="check">
      <div class="wrap split">
        <div class="check-copy">
          <p class="eyebrow">Local contractor introduction</p>
          <h2>Want a fair price for your septic tank replacement without getting overcharged?</h2>
          <p class="check-lead">We work with a network of vetted, tax-cleared local Irish contractors at fair, affordable rates. Fill in your details below and we will put you in touch with one reputable contractor in your county for a clear written quote.</p>
          <ul class="value-list">
            <li><strong>Reputable, grant-experienced contractors.</strong> Vetted, tax-cleared Irish specialists who know council grant paperwork and won&rsquo;t leave you with work the council rejects.</li>
            <li><strong>Fair, transparent written quotes.</strong> Clear upfront pricing so you aren&rsquo;t overcharged or hit with surprise extras.</li>
            <li><strong>One local match, zero spam.</strong> Your details go to one vetted contractor in your county, never sold to a list of callers.</li>
          </ul>
          <p>Your council still decides the grant. We do not award grants. The introduction is free, and there is no obligation to go ahead.</p>
          <p class="check-contact">Rather talk, or send a photo of your council letter? Call <a href="tel:+353862416230">086 241 6230</a> or <a href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">WhatsApp +353 86 241 6230</a>.</p>
        </div>
        <div id="checker" data-county="" data-privacy-href="privacy/" data-guide-href="guides/5-mistakes-septic-tank-grants-ireland-2027.pdf"></div>
      </div>
    </section>
    <section class="section" id="guide">
      <div class="wrap">
        <div class="optin-card">
          <figure class="optin-cover pdf-preview">
            <div class="pdf-stack">
              <img class="pdf-page pdf-page-2" src="images/septic-guide-page-2.webp" alt="Page 2 of the guide, covering mistakes 1 to 3 on timing, the ground and deadlines" width="560" height="792">
              <img class="pdf-page pdf-page-1" src="images/septic-guide-page-1.webp" alt="Page 1 of the 5 Costly Mistakes Irish Homeowners Make With Septic Tank Grants guide" width="560" height="792">
            </div>
            <figcaption>Preview of the 5-page 2027 Irish guide you unlock instantly</figcaption>
          </figure>
          <div class="optin-copy">
            <p class="eyebrow">Free 2027 homeowner checklist (PDF)</p>
            <h2>5 costly mistakes Irish homeowners make with septic tank grants</h2>
            <ul class="optin-points">
              <li>Starting works before the Advisory Notice or written council approval, and losing a grant of up to €12,000.</li>
              <li>Comparing quotes without a site assessment and percolation value, then paying for a bigger system on slow ground.</li>
              <li>Missing the six-month claim window or your Advisory Notice deadline, plus a printable 3-contractor quote worksheet.</li>
            </ul>
            <div id="guide-optin" data-base="" data-source-page="/#guide">
              <noscript><p><a href="guides/5-mistakes-septic-tank-grants-ireland-2027.pdf">Download the PDF</a></p></noscript>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="schemes">
      <span id="grant" aria-hidden="true"></span>
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">2 · The schemes</p>
          <h2>The three grant schemes, side by side</h2>
          <p class="lede">The schemes are run by your City or County Council under the Department of Housing’s 2026 terms, which are the current terms in January 2027. Payment is 85% of the approved cost, capped at €12,000, and is made after the work is finished.</p>
        </div>
        <div class="table-wrap">
          <table class="data schemes">
            <thead><tr><th>Scheme</th><th>Who it is for</th><th>Council forms</th><th>Max grant</th><th>Minimum spend</th><th>Claim deadline</th></tr></thead>
            <tbody>
              <tr>
                <td><strong>National Inspection Plan</strong><span>Failed inspection / Advisory Notice</span></td>
                <td>Your system failed a council inspection and an Advisory Notice was issued. Do not start work before the notice.</td>
                <td>Claim: <b class="f">DWWTS NIP (a)</b></td>
                <td>85%, up to €12,000</td>
                <td>None</td>
                <td>6 months from completion</td>
              </tr>
              <tr>
                <td><strong>Areas for Action</strong><span>As amended by S.I. No. 452 of 2026</span></td>
                <td>You received a letter of potential eligibility from the River Basin Management Service (formerly LAWPRO) or your council. Being in the area is not enough.</td>
                <td>Apply: <b class="f">DWWTS AfA (a)</b><br>Claim: <b class="f">DWWTS AfA (b)</b></td>
                <td>85%, up to €12,000</td>
                <td>€750</td>
                <td>6 months from completion</td>
              </tr>
              <tr>
                <td><strong>High-Status / Blue Dot catchments</strong><span>HSOCA</span></td>
                <td>Your Eircode is in a Blue Dot catchment on the Department’s map, and the council confirms in writing that you may apply.</td>
                <td>Apply: <b class="f">DWWTS HSOCA (a)</b><br>Claim: <b class="f">DWWTS HSOCA (b)</b></td>
                <td>85%, up to €12,000</td>
                <td>€750</td>
                <td>6 months from completion</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul class="rules">
          <li>On Areas for Action and Blue Dot, do not start work before the council’s written approval. Work done too early is not covered.</li>
          <li>The house must be your main home (which may include a private long-term rental), not on a public sewer, built at least 7 years ago, with no DWWTS grant in the last 7 years.</li>
          <li>Each contractor needs current eTax Clearance, and works must meet the EPA 2021 Code of Practice. Routine emptying, servicing and de-sludging never qualify.</li>
          <li>If payment is refused, you can appeal in writing within three weeks of the decision letter.</li>
        </ul>
        <p>Full walkthrough with every form: <a href="guides/septic-tank-grant-schemes-application-forms/">the three schemes, the forms, and how to apply</a>.</p>
      </div>
    </section>

    <section class="section" id="costs">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">3 · Costs and inspections</p>
          <h2>What the work costs, and what the EPA found in 2025</h2>
        </div>
        <div class="split">
          <div>
            <p class="lede">There is no official national price list. These are guide prices published by Irish contractors for replacing a septic tank. The ground, access and the system your site needs move the price more than the tank itself.</p>
            <div class="table-wrap">
              <table class="data">
                <thead><tr><th>Source</th><th>Published guide price</th></tr></thead>
                <tbody>
                  <tr><td><a href="https://drainflow.ie/how-much-does-a-new-septic-tank-cost-in-ireland/" target="_blank" rel="noopener">Drainflow</a></td><td>€7,000 to €14,000 typical; €15,000+ for complicated installations</td></tr>
                  <tr><td><a href="https://drainservice.ie/septic-tank-replacement-cost-ireland/" target="_blank" rel="noopener">Drain Away, 2026 guide</a></td><td>€6,000 to €15,000+ overall; €8,000 to €11,000 for an average domestic replacement</td></tr>
                  <tr><td><a href="https://sepcon.ie/septic-tank-upgrading/" target="_blank" rel="noopener">Sepcon</a> (excluding VAT)</td><td>€7,000 to €9,000 for a 3-bed on excellent soil, up to €11,500 to €17,500 for a 6-bed on poor soil with restricted access</td></tr>
                </tbody>
              </table>
            </div>
            <p class="callout">If approved works cost €10,000, 85% is €8,500 and you pay €1,500. If approved works cost €16,000, 85% would be €13,600, but the grant stops at €12,000, so you pay €4,000.</p>
          </div>
          <figure class="photo">
            <img src="images/irish-percolation-install.jpg" alt="Red and white mini-excavator digging trenches for a new septic drain field in a rural yard" width="1024" height="768">
            <figcaption>Trenches being dug for a new septic drain field. Excavation, stone and reinstatement are often where quotes differ.</figcaption>
          </figure>
        </div>

        <div class="stats">
          <div><b>1,466</b><span>domestic wastewater inspections reported by the EPA for 2025</span></div>
          <div><b>863</b><span>systems failed, a 59% failure rate</span></div>
          <div><b>67%</b><span>failed in Donegal, from 126 inspections</span></div>
        </div>
        <p class="fine">Source: <a href="${EPA_2025_REPORT_URL}" target="_blank" rel="noopener">EPA, Domestic Waste Water Treatment System Inspections 2025</a>. Inspections target higher-risk sites, so a failure rate is not the share of every tank in a county.</p>

        <div class="split split-top">
          <figure class="photo">
            <img src="images/irish-site-assessment.jpg" alt="Survey level on a yellow tripod in open rural grassland, with a field technician holding a survey staff in the distance" width="1600" height="1200">
            <figcaption>Surveying the ground is part of a site suitability assessment, which should happen before anyone prices the job.</figcaption>
          </figure>
          <div>
            <h3>Where inspections failed most often</h3>
            <ul class="county-cards">${countyCards}</ul>
            <h3>Read next</h3>
            <ul class="guide-cards">${GUIDES.map(
              (guide) => `<li><a href="guides/${guide.path}/"><strong>${escapeHtml(guide.h1)}</strong></a></li>`,
            ).join("")}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="counties">
      <div class="wrap">
        <div class="section-head">
          <h2>Every county in the Republic</h2>
          <p class="lede">The grant rules are national. Your council runs the inspection, the letters and the payment. Each county page has its 2025 inspection figures.</p>
        </div>
        <ul class="county-list">${counties}</ul>
      </div>
    </section>

    <section class="section faq" id="faq">
      <div class="wrap">
        <div class="section-head"><h2>Questions homeowners actually ask</h2></div>
        ${faqs}
      </div>
    </section>

    <section class="section final-cta" id="final-cta">
      <div class="wrap final-cta-inner">
        <p class="eyebrow">Before you go</p>
        <h2>Get a clear written quote, or the free checklist</h2>
        <p>If you want one reputable local contractor, start the short check. If you are still comparing, the 5-mistakes PDF is free and unlocks with your email.</p>
        <p class="final-cta-links">
          <a class="button" href="#checker">Get matched with one local contractor</a>
          <a class="button secondary" href="#guide">Get the free 5-mistakes PDF</a>
        </p>
      </div>
    </section>

  </main>`;

  return layout({
    depth: 0,
    title: "Septic Tank Grants Ireland 2027: How the €12,000 Grant Works | septicgrants.ie",
    description:
      "Independent guide to Ireland’s septic tank grants: 85% of the approved cost, up to €12,000, on all three schemes. Estimate your grant, compare the schemes and read the 2027 guides.",
    canonical: `${site}/`,
    body,
    jsonLd: [orgJson, websiteJson, faqJson],
  });
}

function inspectionNote(county: (typeof COUNTIES)[number]): string {
  const rows = COUNTY_INSPECTIONS[county];
  if (!rows.length) return "";
  const sentences = rows.map((row) => {
    const small = row.completed <= 20 ? " That is a small number of inspections, so treat the rate with care." : "";
    return `In 2025, ${escapeHtml(row.authority)} completed ${row.completed} ${row.completed === 1 ? "inspection" : "inspections"} under the National Inspection Plan, and ${row.failureRate} of those systems failed.${small}`;
  });
  return `<div class="county-inspections">
          <h2>Council inspections in 2025</h2>
          <p>${sentences.join(" ")} Inspections are aimed at higher-risk sites, so a failure rate is not the share of every tank in the county.</p>
          <p class="fine">Source: <a href="${EPA_2025_REPORT_URL}" target="_blank" rel="noopener">EPA, Domestic Waste Water Treatment System Inspections 2025</a>, Table 1.</p>
        </div>`;
}

function breadcrumbJson(items: { name: string; url: string }[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  });
}

function countyPage(county: (typeof COUNTIES)[number]): string {
  const donegal = county === "Donegal";
  const notes = donegal
    ? `<p>In 2025, Donegal County Council completed 126 inspections and 67% of those systems failed. Census 2022 recorded 33,731 Donegal households on an individual septic tank or another individual treatment system. The CSO counted 32,041 registered systems in Donegal in 2024.</p>
       <figure class="photo">
         <img src="../../images/irish-site-assessment.jpg" alt="Survey level on a yellow tripod in open rural grassland, with a field technician holding a survey staff in the distance" width="1600" height="1200">
         <figcaption>Surveying the ground is part of a site suitability assessment, which should happen before applying to the county council.</figcaption>
       </figure>`
    : `<figure class="photo">
         <img src="../../images/irish-percolation-install.jpg" alt="Red and white mini-excavator digging trenches for a new septic drain field in a rural yard" width="1024" height="768">
         <figcaption>Trenches being dug for a new septic drain field. Excavation, stone and reinstatement are often where quotes differ.</figcaption>
       </figure>`;

  const body = `
  <main>
    ${notice()}
    <section class="page-hero county-page">
      <div class="wrap">
        <figure class="hero-photo">
          <img src="../../images/irish-rural-home-hero.jpg" alt="Thatched, whitewashed cottage on a grassy hillside in County Wicklow, Ireland" width="1600" height="1200">
          <figcaption>Rural houses on private wastewater systems are spread across County ${escapeHtml(county)}, as they are across the rest of the Republic.</figcaption>
        </figure>
        <div class="hero-grid">
          <div>
            <h1>Septic tank grants in County ${escapeHtml(county)}</h1>
            <p class="lede">${escapeHtml(COUNTY_NOTES[county])}</p>
            <p class="lede">The schemes are the same nationwide: 85% of the approved cost, up to €12,000. ${escapeHtml(COUNTY_COUNCILS[county])} ${county === "Cork" || county === "Dublin" ? "handle" : "handles"} applications for this area.</p>
          </div>
          ${checkerMount(2, county)}
        </div>
      </div>
      <div class="wrap county-notes">
        ${notes}
        ${county === "Donegal" ? "" : inspectionNote(county)}
        <p><a href="../../#schemes">How the three grant schemes work</a> · <a href="../../guides/">Septic tank grant guides</a> · <a href="../../guides/failed-septic-tank-inspection-advisory-notice/">Failed a septic tank inspection?</a></p>
      </div>
    </section>
  </main>`;

  return layout({
    depth: 2,
    title: `Septic Tank Grants in County ${county} | septicgrants.ie`,
    jsonLd: breadcrumbJson([
      { name: "Home", url: `${site}/` },
      { name: "Counties", url: `${site}/#counties` },
      { name: `County ${county}`, url: `${site}/counties/${countySlug(county)}/` },
    ]),
    description: `Plain guide to septic tank grants in County ${county}. Where a grant is awarded, it covers 85% of approved costs, up to €12,000. The council decides.`,
    canonical: `${site}/counties/${countySlug(county)}/`,
    body,
  });
}

function privacyPage(): string {
  const body = `
  <main class="section">
    <div class="wrap" style="max-width:760px">
      <p class="step-label">Privacy</p>
      <h1>Privacy notice</h1>
      <p>septicgrants.ie is an independent Irish homeowner support and contractor-matching service. This notice explains what we collect when you send an eligibility enquiry.</p>
      <h2>What we collect</h2>
      <p>Your name, Irish phone number, email address, county, optional town or Eircode, the answers you give in the checker, and any notes you add. We also record that you agreed to be contacted.</p>
      <h2>Why we use it</h2>
      <p>We use these details to respond to your enquiry and to understand whether a grant route may be relevant. Enquiries are stored in a Google Sheet and an email alert is sent so the enquiry can be followed up. We do not sell your details. We share them with a local contractor only if you have agreed to that, and only so they can contact you about the site assessment or works you asked about.</p>
      <h2>How long we keep it</h2>
      <p>We keep enquiry records for as long as needed to handle the enquiry and any follow-up you ask for, and then delete or anonymise them unless the law requires a longer period.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct, or delete the details you sent, or withdraw consent for further contact. Use the phone number or email you already gave us, and quote your enquiry reference.</p>
      <p class="fine">This service is not affiliated with the Irish Government, the EPA, or any local authority. Council grant files are held by the relevant local authority, not by this website.</p>
    </div>
  </main>`;

  return layout({
    depth: 1,
    title: "Privacy notice | septicgrants.ie",
    description: "How septicgrants.ie uses enquiry details from Irish homeowners.",
    canonical: `${site}/privacy/`,
    body,
  });
}

function notFoundPage(): string {
  return `<!DOCTYPE html>
<html lang="en-IE">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page not found | septicgrants.ie</title>
  <link rel="stylesheet" href="assets/site.css">
</head>
<body>
  <main class="section">
    <div class="wrap">
      <h1>Page not found</h1>
      <p><a id="home-link" href="./">Back to the septic grant guide</a></p>
    </div>
  </main>
  <script>
    var base = location.hostname.endsWith("github.io") ? "/septicgrants-ie/" : "/";
    document.getElementById("home-link").href = base;
    document.querySelector("link[rel=stylesheet]").href = base + "assets/site.css";
  </script>
</body>
</html>
`;
}


const GUIDES: Guide[] = loadGuides(0);
const GUIDES_AT_DEPTH_1: Guide[] = loadGuides(1);
const GUIDES_AT_DEPTH_2: Guide[] = loadGuides(2);

function formatDate(iso: string): string {
  const date = new Date(iso + "T12:00:00Z");
  return date.toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

function guidesIndexPage(): string {
  const cards = GUIDES_AT_DEPTH_1.map(
    (guide) => `<li>
          <a href="${guide.path}/"><strong>${escapeHtml(guide.h1)}</strong></a>
          <span>${escapeHtml(guide.meta_description)}</span>
        </li>`,
  ).join("");
  const body = `
  <main>
    ${notice()}
    <section class="page-hero">
      <div class="wrap guide-wrap">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../">Home</a> <span aria-hidden="true">/</span> <span>Guides</span></nav>
        <h1>Septic tank grant guides</h1>
        <p class="lede">Plain, sourced guides to septic tank grants in Ireland: what a failed inspection means, what replacement costs, and how the three 2026 grant schemes and their forms work.</p>
        <ul class="guide-cards">${cards}</ul>
        <p>Not sure which route fits your house? Try the free <a href="../#checker">septic tank grant eligibility checker</a>.</p>
        ${checkerContactOnly()}
      </div>
    </section>
  </main>`;
  return layout({
    depth: 1,
    title: "Septic Tank Grant Guides Ireland | septicgrants.ie",
    description:
      "Guides to septic tank grants in Ireland: failed inspections and Advisory Notices, replacement costs, and the three 2026 grant schemes and forms.",
    canonical: `${site}/guides/`,
    body,
    jsonLd: [
      breadcrumbJson([
        { name: "Home", url: `${site}/` },
        { name: "Guides", url: `${site}/guides/` },
      ]),
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Septic tank grant guides",
        url: `${site}/guides/`,
        inLanguage: "en-IE",
        hasPart: GUIDES.map((guide) => ({
          "@type": "Article",
          headline: guide.h1,
          url: `${site}/guides/${guide.path}/`,
        })),
      }),
    ],
  });
}

function checkerContactOnly(): string {
  return `<div class="direct-contact"><p><strong>Prefer to talk or send a photo of your council letter?</strong> Call <a href="tel:+353862416230">086 241 6230</a> or <a class="whatsapp-link" href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">message us on WhatsApp (+353 86 241 6230)</a>.</p></div>`;
}

function guidePage(guide: Guide): string {
  const url = `${site}/guides/${guide.path}/`
  const others = GUIDES_AT_DEPTH_2.filter((other) => other.id !== guide.id)
    .map((other) => `<li><a href="../${other.path}/">${escapeHtml(other.h1)}</a></li>`)
    .join("");
  const sources = guide.sources
    .map(
      (source) =>
        `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.title)}</a></li>`,
    )
    .join("");
  const published = guide.drafted || "2026-12-31";
  const body = `
  <main>
    ${notice()}
    <article class="guide">
      <section class="page-hero">
        <div class="wrap guide-wrap">
          <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true">/</span> <a href="../">Guides</a> <span aria-hidden="true">/</span> <span>${escapeHtml(guide.h1)}</span></nav>
          <p class="step-label">Guide</p>
          <h1>${escapeHtml(guide.h1)}</h1>
          <p class="guide-meta">By septicgrants.ie · Published <time datetime="${published}">${formatDate(published)}</time> · ${guide.sources.length} sources</p>
        </div>
      </section>
      <div class="wrap guide-wrap guide-body">
        ${guide.html}
        <section class="guide-sources">
          <h2 id="sources">Sources</h2>
          <ol>${sources}</ol>
        </section>
        ${checkerContactOnly()}
        <section class="guide-related">
          <h2 id="more-guides">More guides</h2>
          <ul>${others}</ul>
          <p><a href="../">All guides</a> · <a href="../../#checker">Check your grant route</a> · <a href="../../#counties">County pages</a></p>
        </section>
      </div>
    </article>
  </main>`;

  const article = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.meta_description,
    inLanguage: "en-IE",
    datePublished: published,
    dateModified: published,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: `${site}/og.jpg`,
    author: { "@type": "Organization", name: "septicgrants.ie", url: `${site}/` },
    publisher: { "@type": "Organization", name: "septicgrants.ie", url: `${site}/` },
  });
  const blocks = [
    article,
    breadcrumbJson([
      { name: "Home", url: `${site}/` },
      { name: "Guides", url: `${site}/guides/` },
      { name: guide.h1, url },
    ]),
  ];
  if (guide.faqs.length) {
    blocks.push(
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }),
    );
  }
  return layout({
    depth: 2,
    title: `${guide.title_tag} | septicgrants.ie`,
    description: guide.meta_description,
    canonical: url,
    body,
    ogType: "article",
    jsonLd: blocks,
  });
}

async function write(path: string, contents: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

const countyUrls = COUNTIES.map(
  (county) =>
    `  <url><loc>${site}/counties/${countySlug(county)}/</loc><changefreq>monthly</changefreq><priority>${county === "Donegal" ? "0.8" : "0.6"}</priority></url>`,
).join("\n");

await copyFile("public/.nojekyll", join(dist, ".nojekyll"));
await write(join(dist, "index.html"), homePage());
await write(join(dist, "privacy/index.html"), privacyPage());
await write(join(dist, "404.html"), notFoundPage());
for (const county of COUNTIES) {
  await write(join(dist, "counties", countySlug(county), "index.html"), countyPage(county));
}
await write(join(dist, "guides", "index.html"), guidesIndexPage());
for (const guide of GUIDES_AT_DEPTH_2) {
  await write(join(dist, "guides", guide.path, "index.html"), guidePage(guide));
}
await write(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${site}/privacy/</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${site}/guides/</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
${GUIDES.map((guide) => `  <url><loc>${site}/guides/${guide.path}/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join("\n")}
${countyUrls}
</urlset>
`,
);
