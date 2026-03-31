// constants for your specific spreadsheet
const SHEET_ID = "YOUR_SPREADSHEET_ID_HERE";
const SHEET_NAME = "Form Responses 1";
const IST_TIMEZONE = "Asia/Kolkata";
const IST_DATETIME_FORMAT = "dd-MMM-yyyy hh:mm:ss a";

/**
 * Normalizes headers to ensure matching even with extra spaces or case differences.
 */
function normalizeHeader(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Maps the specific headers of your sheet to variable names.
 * Adjust the strings below to match your Spreadsheet column headers exactly.
 */
function buildColumnMap(headers) {
  const normalized = headers.map(normalizeHeader);
  return {
    fullName: normalized.indexOf("full name"),
    email: normalized.indexOf("email"),
    size: normalized.indexOf("t-shirt size"),
    ticketId: normalized.indexOf("ticket_id"),
    status: normalized.indexOf("status"),
    scanTime: normalized.indexOf("scan time")
  };
}

function hasMissingColumns(colMap) {
  // Required columns for the script to function correctly
  const required = ["fullName", "ticketId", "status", "scanTime"];
  return required.filter(function(key) {
    return colMap[key] < 0;
  });
}

function getIstDateTimeString() {
  return Utilities.formatDate(new Date(), IST_TIMEZONE, IST_DATETIME_FORMAT) + " IST";
}

function doGet(e) {
  try {
    const action = (e.parameter.action || "scan").toLowerCase();

    // ─── ACTION: getAll ─────────────────────────────────────────────
    if (action === "getall") {
      const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
      const data = sheet.getDataRange().getValues();

      if (!data.length) {
        return jsonOutput({ status: "ERROR", tickets: [] });
      }

      const headers = data[0];
      const col = buildColumnMap(headers);
      const missingColumns = hasMissingColumns(col);

      if (missingColumns.length) {
        return jsonOutput({ status: "ERROR", message: "Missing required column(s): " + missingColumns.join(", "), tickets: [] });
      }

      const tickets = [];
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const ticketId = String(row[col.ticketId]).trim().toUpperCase();
        if (!ticketId) continue;

        tickets.push({
          ticketId: ticketId,
          fullName: row[col.fullName] || "",
          email: row[col.email] || "",
          size: row[col.size] || "",
          status: String(row[col.status]).trim().toUpperCase() || ""
        });
      }

      return jsonOutput({ status: "SUCCESS", count: tickets.length, tickets: tickets });
    }

    // ─── ACTION: update ─────────────────────────────────────────────
    if (action === "update") {
      const ticket = (e.parameter.ticketId || "").trim().toUpperCase();
      const newStatus = (e.parameter.newStatus || "USED").toUpperCase();

      if (!ticket) {
        return jsonOutput({ status: "ERROR", message: "Missing ticketId" });
      }

      const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
      const data = sheet.getDataRange().getValues();

      const headers = data[0];
      const col = buildColumnMap(headers);
      const missingColumns = hasMissingColumns(col);

      if (missingColumns.length) {
        return jsonOutput({ status: "ERROR", message: "Missing required column(s): " + missingColumns.join(", ") });
      }

      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const sheetTicket = String(row[col.ticketId]).trim().toUpperCase();

        if (sheetTicket !== ticket) continue;

        const scanTimeIst = getIstDateTimeString();
        sheet.getRange(i + 1, col.status + 1).setValue(newStatus);
        sheet.getRange(i + 1, col.scanTime + 1).setValue(scanTimeIst);
        sheet.getRange(i + 1, 1, 1, headers.length).setBackground("#d1fae5"); // Light green highlight

        return jsonOutput({ status: "SUCCESS", ticketId: sheetTicket, message: "Status updated to " + newStatus });
      }
      return jsonOutput({ status: "ERROR", message: "Ticket not found" });
    }

    // ─── ACTION: scan ───────────────────────────────────────────────
    const ticket = (e.parameter.ticketId || "").trim().toUpperCase();
    const callback = e.parameter.callback;

    if (!ticket) {
      return jsonOutput({ status: "INVALID" }, callback);
    }

    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();

    const headers = data[0];
    const col = buildColumnMap(headers);
    const missingColumns = hasMissingColumns(col);

    if (missingColumns.length) {
      return jsonOutput({ status: "ERROR", message: "Missing column(s): " + missingColumns.join(", ") }, callback);
    }

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const sheetTicket = String(row[col.ticketId]).trim().toUpperCase();

      if (sheetTicket !== ticket) continue;

      const status = String(row[col.status]).trim().toUpperCase();

      // Check if already used
      if (status === "USED") {
        return jsonOutput({
          status: "ALREADY_USED",
          ticketId: sheetTicket,
          fullName: row[col.fullName],
          email: row[col.email]
        }, callback);
      }

      // Valid first-time scan
      const scanTimeIst = getIstDateTimeString();
      sheet.getRange(i + 1, col.status + 1).setValue("USED");
      sheet.getRange(i + 1, col.scanTime + 1).setValue(scanTimeIst);
      sheet.getRange(i + 1, 1, 1, headers.length).setBackground("#d1fae5");

      return jsonOutput({
        status: "VALID",
        ticketId: sheetTicket,
        fullName: row[col.fullName],
        email: row[col.email],
        size: row[col.size]
      }, callback);
    }

    return jsonOutput({ status: "INVALID" }, callback);

  } catch (err) {
    return jsonOutput({ status: "ERROR", message: err.message }, e.parameter.callback);
  }
}

/**
 * JSON / JSONP helper function
 */
function jsonOutput(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + json + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}
