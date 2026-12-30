// SJK(C) CHUNG HUA TATAU - CATATAN PERHIMPUNAN BACKEND
// Versi 2. Jalankan setupSchoolConfig() SEKALI selepas menampal kod.
// Kemudian Deploy > Manage deployments > Edit > New version > Deploy.

var DEFAULT_PASSWORD = 'YCc9201@Panitia';
var DEFAULT_FOLDER_URL = 'https://drive.google.com/drive/folders/1v13ATtM8b9QNmHMZgCGPOrkR5I8Ar67o';

var DEFAULT_STAFF = [
  'KATHERINE HII SUH YIING',
  'KONG CHAK WAN',
  'LEE SING CHING',
  'CYNTHIA WONG PENG NING',
  'DENIS WONG LEE WUONG',
  'EMPENAI FUNG JIU KEI',
  'ESTHER LIONG CHIEN NING',
  'FERDINAND NG JUN KEAT',
  'JANET TANG KIE DING',
  'JOEY TAN YII TONG',
  'KONG LEE HAW',
  'KONG XIAO JUN',
  'LIONG SIAW LAN',
  'LU SIAO WEE',
  'LUZCLARIZA ANAK TOMAS',
  'MARYAM JAMILAH BINTI ABDUL RAHMAN @ AZMEN',
  'PRISCILLA KHO HUEY TING',
  'RAYMOND NGOI YUNG TAH',
  'TAN YIEN HAN',
  'WENDY KONG PEI WEN',
  'ELBIN LEE HAU HUA',
  'KIU YIENG LING',
  'WONG SIEW KEE'
];

// Jalankan fungsi ini sekali secara manual dari Apps Script editor.
function setupSchoolConfig() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('ADMIN_PASSWORD', DEFAULT_PASSWORD);
  props.setProperty('folderUrl', DEFAULT_FOLDER_URL);
  props.setProperty('staff', JSON.stringify(DEFAULT_STAFF));
  Logger.log('Konfigurasi sekolah berjaya disediakan. Bilangan staf: ' + DEFAULT_STAFF.length);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'status') {
      var saved = CacheService.getScriptCache().get('up_' + p.requestId);
      return json_(saved ? { ok: true, version: 2, found: true, name: JSON.parse(saved).name }
                         : { ok: true, version: 2, found: false });
    }
    var props = PropertiesService.getScriptProperties();
    return json_({
      ok: true,
      version: 2,
      folderUrl: props.getProperty('folderUrl') || DEFAULT_FOLDER_URL,
      staff: JSON.parse(props.getProperty('staff') || JSON.stringify(DEFAULT_STAFF))
    });
  } catch (err) {
    return json_({ ok: false, version: 2, error: String(err) });
  }
}

function doPost(e) {
  var body = (e && e.postData && e.postData.contents) || '';
  if (body.charAt(0) !== '{') return legacyPost_(e);
  try {
    var req = JSON.parse(body);
    if (req.action === 'saveConfig') return json_(saveConfig_(req));
    if (req.action === 'upload') return json_(upload_(req));
    throw new Error('Tindakan tidak dikenali.');
  } catch (err) {
    return json_({ ok: false, version: 2, error: String((err && err.message) || err) });
  }
}

function folderIdFromUrl_(url) {
  var m = String(url || '').match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : '';
}

function checkFolder_(folderId) {
  // Web App runs as the school account. That account must own or have Editor access.
  return DriveApp.getFolderById(folderId);
}

function saveConfig_(req) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('ADMIN_PASSWORD') || DEFAULT_PASSWORD;
  if (String(req.password || '') !== expected) throw new Error('Kata laluan tidak betul.');

  if (req.folderUrl !== undefined) {
    var id = folderIdFromUrl_(req.folderUrl);
    if (!id) throw new Error('Pautan folder tidak sah.');
    checkFolder_(id);
    props.setProperty('folderUrl', String(req.folderUrl));
  }
  if (req.staff !== undefined) {
    if (!Array.isArray(req.staff) || req.staff.length > 200) throw new Error('Senarai staf tidak sah.');
    var cleaned = req.staff.map(function (s) {
      return String(s).replace(/\s+/g, ' ').trim().slice(0, 100);
    }).filter(function (s) { return s !== ''; });
    props.setProperty('staff', JSON.stringify(cleaned));
  }
  return { ok: true, version: 2 };
}

function upload_(req) {
  var requestId = String(req.requestId || '');
  if (!/^[a-zA-Z0-9-]{8,60}$/.test(requestId)) throw new Error('ID permintaan tidak sah.');
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var cache = CacheService.getScriptCache();
    var saved = cache.get('up_' + requestId);
    if (saved) return { ok: true, version: 2, name: JSON.parse(saved).name };

    var encoded = String(req.data || '');
    if (!encoded) throw new Error('Data PDF tiada.');
    if (encoded.length > 28000000) throw new Error('Fail melebihi had 20 MB.');

    var configured = PropertiesService.getScriptProperties().getProperty('folderUrl') || DEFAULT_FOLDER_URL;
    var folderId = configured ? folderIdFromUrl_(configured) : String(req.folderId || '');
    if (!folderId) throw new Error('Folder ID tiada.');

    var folder = checkFolder_(folderId);
    var bytes = Utilities.base64Decode(encoded);
    if (bytes.length > 20 * 1024 * 1024) throw new Error('Fail melebihi had 20 MB.');
    if (bytes.length < 5 || bytes.slice(0, 5).map(function (b) { return String.fromCharCode(b); }).join('') !== '%PDF-') {
      throw new Error('Kandungan fail bukan PDF yang sah.');
    }

    var name = String(req.fileName || 'Laporan Perhimpunan.pdf')
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 140);
    var file = folder.createFile(Utilities.newBlob(bytes, 'application/pdf', name));
    cache.put('up_' + requestId, JSON.stringify({ name: file.getName() }), 21600);
    return { ok: true, version: 2, name: file.getName() };
  } finally {
    lock.releaseLock();
  }
}

function legacyPost_(e) {
  var p = (e && e.parameter) || {};
  var result;
  try {
    if (p.mimeType !== 'application/pdf') throw new Error('Hanya fail PDF diterima.');
    result = upload_(p);
  } catch (err) {
    result = { ok: false, error: String(err) };
  }
  result.type = 'drive-upload-result';
  result.requestId = String(p.requestId || '');
  var payload = JSON.stringify(result).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput('<script>window.top.postMessage(' + payload + ', "*");</script>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
