// Hotel votes stored in a Google Sheet, so voting works on GitHub Pages.
// Setup (5 minutes, free):
//  1. Create a new Google Sheet (any name). Menu: Extensions → Apps Script.
//  2. Delete the sample code, paste this whole file, click Save.
//  3. Deploy → New deployment → type "Web app".
//       Execute as: Me      Who has access: Anyone
//     Click Deploy, allow access, and copy the Web app URL (ends in /exec).
//  4. Put that URL in index.html:  const VOTE_SERVER = 'https://script.google.com/macros/s/.../exec';
//     then commit and push.
// Votes appear in the sheet's "votes" tab: name | hotel | time.

const HOTELS = ['zostel', 'jagat', 'udaikothi', 'budget', 'lakend', 'radisson', 'trident'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('votes');
  if (!sh) { sh = ss.insertSheet('votes'); sh.appendRow(['name', 'hotel', 'time']); }
  return sh;
}

function list_() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  return rows.filter(r => r[0]).map(r => ({ name: String(r[0]), hotel: String(r[1]), at: String(r[2]) }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ votes: list_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!name) return json_({ error: 'Name is required' });
    if (body.hotel !== null && HOTELS.indexOf(body.hotel) < 0) return json_({ error: 'Unknown hotel' });

    const sh = sheet_();
    const names = sh.getDataRange().getValues().map(r => String(r[0]).toLowerCase());
    const row = names.indexOf(name.toLowerCase(), 1);          // one vote per person
    if (body.hotel === null) {
      if (row > 0) sh.deleteRow(row + 1);                       // take back my vote
    } else if (row > 0) {
      sh.getRange(row + 1, 1, 1, 3).setValues([[name, body.hotel, new Date().toISOString()]]);
    } else {
      sh.appendRow([name, body.hotel, new Date().toISOString()]);
    }
    return json_({ votes: list_() });
  } finally {
    lock.releaseLock();
  }
}
