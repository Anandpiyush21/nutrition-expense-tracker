/**
 * Shared helpers for reading/writing sheet rows as plain objects.
 * Apps Script merges every .gs file in the project into one global scope,
 * so these functions are available to every *Service.gs file unqualified.
 */

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_(name) {
  var sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) {
    throw new Error('Sheet not found: ' + name + '. Run setupSpreadsheet() first.');
  }
  return sheet;
}

function getHeaders_(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return [];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0];
}

/** Reads every data row (below the header) into an array of plain objects keyed by header name. */
function getAllRows_(sheet) {
  var headers = getHeaders_(sheet);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function (row) {
    return rowToObject_(headers, row);
  });
}

function rowToObject_(headers, row) {
  var obj = {};
  for (var i = 0; i < headers.length; i++) {
    obj[headers[i]] = decodeCell_(row[i]);
  }
  return obj;
}

function objectToRow_(headers, obj) {
  return headers.map(function (key) {
    return encodeCell_(obj[key]);
  });
}

// Arrays/objects are stored as JSON text in a single cell; booleans/numbers/strings pass through.
function encodeCell_(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return value;
}

function decodeCell_(value) {
  if (typeof value !== 'string') return value;
  var trimmed = value.trim();
  if (trimmed.length === 0) return value;
  if ((trimmed[0] === '{' && trimmed[trimmed.length - 1] === '}') || (trimmed[0] === '[' && trimmed[trimmed.length - 1] === ']')) {
    try {
      return JSON.parse(trimmed);
    } catch (e) {
      return value;
    }
  }
  return value;
}

function findRowIndexById_(sheet, id) {
  var idCol = getHeaders_(sheet).indexOf('id');
  if (idCol === -1) throw new Error('Sheet ' + sheet.getName() + ' has no id column');
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, idCol + 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === id) return i + 2; // 1-indexed, +1 for header row
  }
  return -1;
}

function upsertById_(sheet, obj) {
  var headers = getHeaders_(sheet);
  var rowIndex = findRowIndexById_(sheet, obj.id);
  var row = objectToRow_(headers, obj);
  if (rowIndex === -1) {
    sheet.appendRow(row);
  } else {
    sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  }
  return obj;
}

function deleteById_(sheet, id) {
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex !== -1) sheet.deleteRow(rowIndex);
}

/** Meal logs are append-only: soft-delete sets a tombstone flag instead of removing the row. */
function softDeleteById_(sheet, id) {
  var headers = getHeaders_(sheet);
  var deletedCol = headers.indexOf('deleted');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1 || deletedCol === -1) return;
  sheet.getRange(rowIndex, deletedCol + 1).setValue(true);
}

function generateId_() {
  return Utilities.getUuid();
}

function nowIso_() {
  return new Date().toISOString();
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function successResponse_(data) {
  return jsonResponse_({ data: data });
}

function errorResponse_(message) {
  return jsonResponse_({ error: String(message) });
}
