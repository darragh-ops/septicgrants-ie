import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { COUNTIES, COUNTY_COUNCILS, COUNTY_NOTES, countySlug } from "../src/lib/counties";
import { FAQS } from "../src/lib/faq";
import { loadGuides, type Guide } from "./guides";
import { COUNTY_INSPECTIONS, EPA_2025_REPORT_URL } from "../src/lib/county-inspections";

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
        <strong>septicgrants.ie</strong>
        <span>A plain guide to septic tank grants in Ireland</span>
      </a>
      <nav class="site-nav" aria-label="Site">
        <a href="${p}#grant">The grant</a>
        <a href="${p}#costs">Costs</a>
        <a href="${p}#counties">Counties</a>
        <a href="${p}guides/">Guides</a>
        <a href="${p}#faq">Questions</a>
        <a href="${p}#checker">Check your route</a>
        <a class="nav-phone" href="tel:+353862416230">086 241 6230</a>
        <a class="nav-whatsapp" href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">WhatsApp</a>
      </nav>
    </div>
  </header>
  ${options.body}
  <footer class="site-footer">
    <div class="wrap">
      <p>Independent Irish guide &amp; installer matching. Not affiliated with the EPA, the Department of Housing, or any local authority. Your council decides the grant.</p>
      <p>Grant figures follow the Department of Housing, Local Government and Heritage terms for 2026, and the EPA inspection pages. Estimates here are a guide only. They are not a grant offer, a site assessment, or a quotation.</p>
      <p><a href="${p}privacy/">Privacy</a> · <a href="${p}guides/">Guides</a> · <a href="${p}#faq">Questions</a> · <a href="${p}counties/donegal/">County Donegal</a> · <a href="tel:+353862416230">Call 086 241 6230</a> · <a href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">WhatsApp (+353 86 241 6230)</a></p>
    </div>
  </footer>
  <script type="module" src="${p}assets/checker.js"></script>
</body>
</html>
`;
}

function checkerMount(depth: number, county = ""): string {
  const p = prefix(depth);
  return `<div id="checker" data-county="${escapeHtml(county)}" data-privacy-href="${p}privacy/"></div><div class="direct-contact"><p><strong>Prefer to talk or send a photo of your council letter?</strong> Call <a href="tel:+353862416230">086 241 6230</a> or <a class="whatsapp-link" href="https://wa.me/353862416230?text=Hi%2C%20I%27d%20like%20to%20check%20my%20septic%20tank%20grant%20eligibility" target="_blank" rel="noopener">message us on WhatsApp (+353 86 241 6230)</a>.</p></div>`;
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

  const body = `
  <main>
    ${notice()}
    <section class="hero">
      <div class="wrap">
        <figure class="hero-photo">
          <img src="images/irish-rural-home-hero.jpg" alt="Whitewashed rural cottage behind a dry stone wall, with green hills under an overcast sky" width="1280" height="720">
          <figcaption>Many rural houses in Ireland still treat their own wastewater. The grant, where it applies, is for repair or replacement after the council confirms eligibility.</figcaption>
        </figure>
        <div class="hero-grid">
          <div>
            <h1>Septic tank grants in Ireland, explained plainly.</h1>
            <p class="lede">If a grant is awarded, it covers 85% of the approved cost, up to €12,000. The maximum rose from €5,000 on 1 January 2024. The old rule that the tank had to be registered before 1 February 2013 was dropped at the same time. Registration is still required by law.</p>
            <p class="lede">Use the checker to see which of the three routes is closest to your situation, and what the €12,000 cap would mean for a typical job. You can stop there. If you want local quotes, you can leave your details afterwards.</p>
          </div>
          ${checkerMount(0)}
        </div>
      </div>
    </section>

    <section class="section" id="grant">
      <div class="wrap">
        <div class="section-head">
          <h2>The three grant routes</h2>
          <p class="lede">A defective tank does not qualify on its own. The 2026 schemes are administered by your City or County Council. Payment is 85% of the approved cost, capped at €12,000.</p>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Route</th><th>What has to happen first</th><th>Minimum spend</th></tr></thead>
            <tbody>
              <tr>
                <td>National Inspection Plan</td>
                <td>A council inspection fails and an Advisory Notice is issued. The council gives at least 10 working days’ notice before inspecting. The Advisory Notice follows within 21 days. If you disagree, a re-inspection costs €20.</td>
                <td>No minimum spend</td>
              </tr>
              <tr>
                <td>Priority Areas for Action</td>
                <td>A letter of potential eligibility from the River Basin Management Service, formerly LAWPRO, or from your county council. Being in the area is not enough on its own.</td>
                <td>€750</td>
              </tr>
              <tr>
                <td>High Status Objective Catchment Areas</td>
                <td>The Eircode falls inside a high-status catchment on the Department’s map, and the council confirms in writing that you may apply.</td>
                <td>€750</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul class="rules" style="margin-top:1.1rem">
          <li>Do not start work before the Advisory Notice, or before written council approval on the catchment routes. Work done too early is not covered.</li>
          <li>Routine emptying, servicing and de-sludging never qualify.</li>
          <li>The house must be your main home, which the 2026 terms say may include a private long-term rental. It must not be connected to a public sewer, must have been built at least 7 years ago, and must not have had a DWWTS grant in the last 7 years.</li>
          <li>The contractor needs current eTax Clearance: a Tax Clearance Access Number and tax reference number. Works must meet the EPA 2021 Code of Practice.</li>
          <li>The grant is paid after the work is finished and the council is satisfied. Claim within 6 months of completion.</li>
          <li>Tank registration costs €50 at protectourwater.ie. Failure to register can lead to a fine of up to €5,000 if convicted.</li>
        </ul>
      </div>
    </section>

    <section class="section" id="costs">
      <div class="wrap split">
        <div>
          <h2>What the work usually costs</h2>
          <p class="lede">There is no official national price list. The ranges below are guide prices published by Irish contractors for replacing a septic tank, so treat them as a starting point, not a quotation. The ground, access and the system the site needs move the price more than the tank itself.</p>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Source</th><th>Published guide price</th></tr></thead>
              <tbody>
                <tr><td><a href="https://drainflow.ie/how-much-does-a-new-septic-tank-cost-in-ireland/" target="_blank" rel="noopener">Drainflow</a></td><td>€7,000–€14,000 typical; €15,000+ for complicated installations</td></tr>
                <tr><td><a href="https://drainservice.ie/septic-tank-replacement-cost-ireland/" target="_blank" rel="noopener">Drain Away, 2026 guide</a></td><td>€6,000–€15,000+ overall; €8,000–€11,000 for an average domestic replacement</td></tr>
                <tr><td><a href="https://sepcon.ie/septic-tank-upgrading/" target="_blank" rel="noopener">Sepcon</a> (excluding VAT)</td><td>€7,000–€9,000 for a 3-bed on excellent soil, up to €11,500–€17,500 for a 6-bed on poor soil with restricted access</td></tr>
              </tbody>
            </table>
          </div>
          <p>Slow ground, a failed percolation test or poor access can mean a treatment plant, a raised percolation area or another engineered option, which usually costs more. For the full breakdown, see our guide to <a href="guides/septic-tank-replacement-cost-ireland/">septic tank replacement costs in Ireland</a>.</p>
          <p class="callout">If approved works cost €10,000, 85% is €8,500 and you pay €1,500. If approved works cost €16,000, 85% would be €13,600, but the grant stops at €12,000, so you pay €4,000. The cap is reached at about €14,118 of approved cost.</p>
        </div>
        <figure class="photo">
          <img src="images/irish-percolation-install.jpg" alt="Yellow mini-excavator beside gravel-filled percolation trenches in a rural garden next to a dry stone wall" width="1152" height="864">
          <figcaption>Gravel-lined percolation trenches installed to the EPA 2021 Code of Practice.</figcaption>
        </figure>
      </div>
    </section>

    <section class="section">
      <div class="wrap split">
        <figure class="photo">
          <img src="images/irish-site-assessment.jpg" alt="Site engineer in a high-visibility vest reviewing plans on a clipboard with a homeowner outside a farmhouse" width="1152" height="864">
          <figcaption>A typical site suitability walkthrough: reviewing the Advisory Notice and percolation layout before applying to the county council.</figcaption>
        </figure>
        <div>
          <h2>Before anyone prices the job</h2>
          <p class="lede">The ground decides the system. A trial hole and percolation tests show whether a conventional tank and percolation area will work, or whether the site needs a treatment plant and a polishing filter. That report is what the council and the contractor both need.</p>
          <p>If you have an Advisory Notice, keep it with the site notes. The notice sets the deadline. The assessment sets what can actually be built on that ground.</p>
        </div>
      </div>
    </section>

    <section class="section" id="counties">
      <div class="wrap">
        <div class="section-head">
          <h2>Donegal, and the other 25 counties</h2>
          <p class="lede">The grant rules are national. Your council runs the inspection, the letter and the payment. This guide covers every county in the Republic.</p>
        </div>
        <p>In 2025 the EPA reported 1,466 domestic wastewater inspections nationwide. 863 failed. That is a 59% failure rate. Donegal County Council completed 126 inspections, and 67% of those systems failed. From 2013 to 2025, 483 Donegal systems failed inspection, and 77% had been fixed by the end of 2025. Donegal was one of three councils that did not finish its 2025 inspection allocation.</p>
        <p>Census 2022 recorded 31,576 Donegal households on an individual septic tank, and a further 2,155 on another individual treatment system: 33,731 households in all. The CSO counted 32,041 registered domestic wastewater systems in Donegal in 2024. Inspections are aimed at higher-risk sites, so a failure rate is not the share of every tank in the county.</p>
        <p>Source: EPA, Domestic Waste Water Treatment System Inspections 2025; CSO Census 2022; CSO Domestic Waste Water Treatment Systems 2024. <a href="counties/donegal/">Donegal grant notes</a></p>
        <ul class="county-list">${counties}</ul>
      </div>
    </section>

    <section class="section" id="guides">
      <div class="wrap">
        <div class="section-head">
          <h2>Guides for homeowners</h2>
          <p class="lede">Longer, sourced guides on the questions that come up after a council letter arrives.</p>
        </div>
        <ul class="guide-cards">${GUIDES.map(
          (guide) => `<li><a href="guides/${guide.path}/"><strong>${escapeHtml(guide.h1)}</strong></a><span>${escapeHtml(guide.meta_description)}</span></li>`,
        ).join("")}</ul>
        <p><a href="guides/">See all guides</a></p>
      </div>
    </section>

    <section class="section faq" id="faq">
      <div class="wrap">
        <div class="section-head"><h2>Questions homeowners actually ask</h2></div>
        ${faqs}
      </div>
    </section>
  </main>`;

  return layout({
    depth: 0,
    title: "Septic Tank Grants Ireland | Eligibility Checker | septicgrants.ie",
    description:
      "Plain-English guide to Ireland’s septic tank grants: 85% of approved costs, up to €12,000. Check which route may fit, and ask for local quotes if you want them.",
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
         <img src="../../images/irish-site-assessment.jpg" alt="Site engineer in a high-visibility vest reviewing plans on a clipboard with a homeowner outside a farmhouse" width="1152" height="864">
         <figcaption>A typical site suitability walkthrough: reviewing the Advisory Notice and percolation layout before applying to the county council.</figcaption>
       </figure>`
    : `<figure class="photo">
         <img src="../../images/irish-percolation-install.jpg" alt="Yellow mini-excavator beside gravel-filled percolation trenches in a rural garden next to a dry stone wall" width="1152" height="864">
         <figcaption>Gravel-lined percolation trenches installed to the EPA 2021 Code of Practice.</figcaption>
       </figure>`;

  const body = `
  <main>
    ${notice()}
    <section class="page-hero county-page">
      <div class="wrap">
        <figure class="hero-photo">
          <img src="../../images/irish-rural-home-hero.jpg" alt="Whitewashed rural cottage behind a dry stone wall, with green hills under an overcast sky" width="1280" height="720">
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
        <p><a href="../../#grant">How the three grant routes work</a> · <a href="../../guides/">Septic tank grant guides</a> · <a href="../../guides/failed-septic-tank-inspection-advisory-notice/">Failed a septic tank inspection?</a></p>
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
