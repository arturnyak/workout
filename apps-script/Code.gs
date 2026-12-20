/**
 * Workout app backup: Google Apps Script web app.
 * Saves the app data in Google Drive:
 *   My Drive / Workout / Weight              (Google Sheet: date, kg)
 *   My Drive / Workout / backup / workout-backup.json             (full data, for restore)
 *   My Drive / Workout / backup / workout-backup-YYYY-MM-DD.json  (one copy per day, the last 7)
 *
 * Older daily copies go to the Drive trash. The main file always has all data.
 *
 * The script never deletes records: it merges what the phone sends with what is
 * already in Drive (per record, the newer one wins) and sends the result back.
 * A new, empty phone therefore gets all the old data on its first backup.
 *
 * Setup: see SETUP.md. Run setup() once, then deploy as a web app.
 */

const APP_URL = 'https://arturnyak.github.io/workout/';
const ROOT_NAME = 'Workout';
const BACKUP_NAME = 'backup';
const MAIN_FILE = 'workout-backup.json';
const SHEET_NAME = 'Weight';
const KEEP_DAYS = 7;

/** Run once in the editor. Makes the key and the folders. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('KEY', key);
  }
  folders_();
  Logger.log('Key: ' + key);
  Logger.log('Next: Deploy > New deployment > Web app. Then run setupLink().');
}

/** Run after the deployment. Logs a link that sets up the app on the phone. */
function setupLink() {
  const key = PropertiesService.getScriptProperties().getProperty('KEY');
  const url = ScriptApp.getService().getUrl();
  if (!key) { Logger.log('Run setup() first.'); return; }
  if (!url || !/\/exec$/.test(url)) {
    Logger.log('No web app URL found. Deploy first, or copy the Web app URL from the deploy dialog. Key: ' + key);
    return;
  }
  Logger.log('Web app URL: ' + url);
  Logger.log('Key: ' + key);
  Logger.log('Setup link (open it on the phone): ' + APP_URL + '#url=' + encodeURIComponent(url) + '&key=' + key);
}

function doGet() {
  return ContentService.createTextOutput('Workout backup is running.');
}

function doPost(e) {
  let lock = null;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || req.key !== key) return json_({ ok: false, error: 'wrong key' });
    if (req.action !== 'sync') return json_({ ok: false, error: 'unknown action' });
    if (!req.data || typeof req.data !== 'object') return json_({ ok: false, error: 'no data' });

    lock = LockService.getScriptLock();
    lock.waitLock(20000);

    const f = folders_();
    const mainFile = findFile_(f.backup, MAIN_FILE);
    let stored = { version: 1, workouts: {}, weights: {} };
    if (mainFile) stored = JSON.parse(mainFile.getBlob().getDataAsString() || '{}');

    const merged = mergeData(stored, req.data);
    merged.savedAt = new Date().toISOString();
    const text = JSON.stringify(merged);

    if (mainFile) mainFile.setContent(text);
    else f.backup.createFile(MAIN_FILE, text, 'application/json');

    const today = /^\d{4}-\d{2}-\d{2}$/.test(req.today || '') ? req.today
      : Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const dayName = 'workout-backup-' + today + '.json';
    const dayFile = findFile_(f.backup, dayName);
    if (dayFile) dayFile.setContent(text);
    else f.backup.createFile(dayName, text, 'application/json');
    trashOldCopies_(f.backup);

    writeWeightSheet_(f.root, merged);

    return json_({ ok: true, data: merged });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    if (lock) lock.releaseLock();
  }
}

/** Same merge as in index.html: per record, the newer "updated" wins. */
function mergeData(a, b) {
  // Every key that holds records merges the same way, also keys that later app versions add.
  const out = { version: 1, workouts: {}, weights: {} };
  const keys = {};
  [a, b].forEach(function (x) { Object.keys(x || {}).forEach(function (k) { if (x[k] && typeof x[k] === 'object' && !Array.isArray(x[k])) keys[k] = 1; }); });
  Object.keys(keys).forEach(function (k) {
    out[k] = out[k] || {};
    const A = (a && a[k]) || {}, B = (b && b[k]) || {};
    Object.keys(A).forEach(function (id) { out[k][id] = A[id]; });
    Object.keys(B).forEach(function (id) {
      if (!out[k][id] || (B[id].updated || 0) > (out[k][id].updated || 0)) out[k][id] = B[id];
    });
  });
  return out;
}

function writeWeightSheet_(root, data) {
  let ss = null;
  const it = root.getFilesByType(MimeType.GOOGLE_SHEETS);
  while (it.hasNext()) {
    const file = it.next();
    if (file.getName() === SHEET_NAME) { ss = SpreadsheetApp.openById(file.getId()); break; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_NAME);
    DriveApp.getFileById(ss.getId()).moveTo(root);
  }
  const rows = Object.keys(data.weights).map(function (d) { return data.weights[d]; })
    .filter(function (w) { return !w.deleted && w.kg; })
    .sort(function (x, y) { return x.date < y.date ? -1 : 1; })
    .map(function (w) { return [w.date, w.kg]; });
  const sh = ss.getSheets()[0];
  sh.clearContents();
  const all = [['Date', 'kg']].concat(rows);
  sh.getRange(1, 1, all.length, 1).setNumberFormat('@');
  if (all.length > 1) sh.getRange(2, 2, all.length - 1, 1).setNumberFormat('0.0');
  sh.getRange(1, 1, all.length, 2).setValues(all);
}

function folders_() {
  const props = PropertiesService.getScriptProperties();
  const root = folderById_(props.getProperty('ROOT_ID')) || childFolder_(DriveApp.getRootFolder(), ROOT_NAME);
  const backup = folderById_(props.getProperty('BACKUP_ID')) || childFolder_(root, BACKUP_NAME);
  props.setProperty('ROOT_ID', root.getId());
  props.setProperty('BACKUP_ID', backup.getId());
  return { root: root, backup: backup };
}

function folderById_(id) {
  if (!id) return null;
  try { const f = DriveApp.getFolderById(id); return f.isTrashed() ? null : f; } catch (e) { return null; }
}

function childFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function findFile_(folder, name) {
  const it = folder.getFilesByName(name);
  while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f; }
  return null;
}

/** Keeps the newest KEEP_DAYS daily copies. Touches only files with the exact daily name. */
function trashOldCopies_(folder) {
  const days = [], it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (/^workout-backup-\d{4}-\d{2}-\d{2}\.json$/.test(f.getName()) && !f.isTrashed()) days.push(f);
  }
  days.sort(function (a, b) { return a.getName() < b.getName() ? 1 : -1; });
  days.slice(KEEP_DAYS).forEach(function (f) { f.setTrashed(true); });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
