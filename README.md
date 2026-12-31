# septicgrants.ie

Independent Irish septic tank grant guide and eligibility checker for the Republic of Ireland. The site is static and is meant to be hosted on GitHub Pages.

This site is not affiliated with the Irish Government, the EPA, or any local authority.

## What it does

- Public 4-step eligibility checker and grant estimator
- Lead capture with GDPR consent, posted to a Google Sheet
- County pages for all 26 counties, with a Donegal spotlight
- FAQ structured data, `robots.txt`, and `sitemap.xml`

## Local build

```bash
npm install
npm run build
npm run preview
```

The static site is written to `dist/`. Relative links let the same build work at `https://darragh-ops.github.io/septicgrants-ie/` and, once DNS is pointed, at `https://septicgrants.ie/`.

`public/CNAME` contains `septicgrants.ie`. Pushing to `main` runs `.github/workflows/deploy-pages.yml`.

## Google Sheet

Follow `SETUP-GOOGLE-SHEET.md`. The only site setting is `GOOGLE_SHEET_WEBHOOK_URL` in `src/config.ts`.

## Grant figures

Public copy follows the 2026 Department of Housing, Local Government and Heritage DWWTS grant terms: 85% of the approved cost, up to €12,000, under the National Inspection Plan, Areas for Action, and High Status Objective Catchment schemes. Councils decide eligibility and approved cost.
