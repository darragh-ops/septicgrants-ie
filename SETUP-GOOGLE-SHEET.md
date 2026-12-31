# Connect septicgrants.ie to a Google Sheet

The static site posts each enquiry to a Google Apps Script web app. That script writes the row and emails `darraghshiel123@gmail.com`.

1. Create a Google Sheet for the leads. Open **Extensions → Apps Script**, delete the starter code, and paste in the contents of `google-apps-script/Code.gs`. Save the project.

2. Click **Deploy → New deployment**. Choose the gear icon, then **Web app**. Set **Execute as** to **Me**, and set **Who has access** to **Anyone**. Click **Deploy** and authorise the script when Google asks.

3. Copy the web app URL. It ends in `/exec`.

4. Paste that URL into `src/config.ts` as the value of `GOOGLE_SHEET_WEBHOOK_URL`, then rebuild and publish the site. Until that URL is pasted, the checker still validates the form and shows the confirmation, and it logs the enquiry in the browser console for testing.

In the sheet, use **File → Download → Microsoft Excel (.xlsx)** whenever you want a one-click Excel export.
