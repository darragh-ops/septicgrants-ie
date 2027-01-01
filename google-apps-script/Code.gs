var NOTIFY_EMAIL = "darraghshiel123@gmail.com";
var HEADERS = [
  "Timestamp",
  "Status",
  "Priority",
  "Full Name",
  "Phone",
  "Email",
  "County",
  "Town / Eircode",
  "Qualifying Route",
  "System Need",
  "Timeline",
  "Estimated Grant",
  "Notes",
  "Source",
];

function doPost(e) {
  var data = readPayload(e);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureHeader(sheet);

  // PDF guide downloads (5 costly mistakes checklist). Logged, never passed to contractors.
  if (data.leadType === "guide_download") {
    sheet.appendRow([
      new Date(),
      "Guide download",
      "",
      "",
      "",
      cell(data.email),
      cell(data.county),
      "",
      "PDF guide: 5 costly mistakes (not a contractor enquiry)",
      "",
      "",
      "",
      "Page: " + cell(data.sourcePage),
      "septicgrants.ie (guide_download)",
    ]);
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "Septic grants PDF download: " + (data.email || "no email") + (data.county ? " (" + data.county + ")" : ""),
      body: [
        "Someone downloaded the 5 costly mistakes PDF from septicgrants.ie.",
        "",
        "Lead type: guide_download",
        "Email: " + (data.email || ""),
        "County: " + (data.county || "not given"),
        "Page: " + (data.sourcePage || ""),
        "",
        "Guide downloads are not passed to contractors.",
      ].join("\n"),
    });
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  }

  var row = [
    new Date(),
    cell(data.status || "New"),
    cell(data.priority),
    cell(data.fullName),
    cell(data.phone),
    cell(data.email),
    cell(data.county),
    cell(data.townOrEircode),
    cell(data.qualifyingRoute),
    cell(data.systemNeed),
    cell(data.timeline),
    cell(data.estimatedGrant),
    cell(data.notes),
    cell(data.source || "septicgrants.ie"),
  ];
  sheet.appendRow(row);

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: "New septic grant enquiry: " + (data.fullName || "unnamed") + " (" + (data.county || "no county") + ")",
    body: [
      "A new enquiry arrived from septicgrants.ie.",
      "",
      "Status: " + (data.status || "New"),
      "Priority: " + (data.priority || ""),
      "Full name: " + (data.fullName || ""),
      "Phone: " + (data.phone || ""),
      "Email: " + (data.email || ""),
      "County: " + (data.county || ""),
      "Town / Eircode: " + (data.townOrEircode || ""),
      "Qualifying route: " + (data.qualifyingRoute || ""),
      "System need: " + (data.systemNeed || ""),
      "Timeline: " + (data.timeline || ""),
      "Estimated grant: " + (data.estimatedGrant || ""),
      "Notes: " + (data.notes || ""),
      "Source: " + (data.source || "septicgrants.ie"),
      "Reference: " + (data.reference || ""),
    ].join("\n"),
  });

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function readPayload(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (error) {
      // Fall through to form fields when the body is not JSON.
    }
  }
  return (e && e.parameter) || {};
}

function ensureHeader(sheet) {
  if (sheet.getLastRow() > 0) return;
  sheet.appendRow(HEADERS);
  var header = sheet.getRange(1, 1, 1, HEADERS.length);
  header.setFontWeight("bold");
  header.setBackground("#1E4D3B");
  header.setFontColor("#FAF9F6");
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, HEADERS.length);
}

function cell(value) {
  var text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) return "'" + text;
  return text;
}
