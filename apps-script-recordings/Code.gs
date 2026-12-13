/** LEC · Kiểm tra buổi dạy (chạy trên tài khoản teachers.lucinaenglish@gmail.com)
 *  Nguồn: file "Notes by Gemini" (tab Transcript + Full notes) và video Recording mà Google Meet tự lưu.
 *  Kết quả ghi vào Google Sheet "LEC · Kiểm tra buổi dạy GV" (chia sẻ cho ntn.nhung208@gmail.com),
 *  trang Quản trị tổng (tab "Vận hành GV") đọc sheet này.
 *  Cài đặt lần đầu: chạy setup(). Sau đó tự chạy mỗi đêm 02:00 (checkNew).
 */
var ADMIN_EMAIL = 'ntn.nhung208@gmail.com';
var TZ = 'Asia/Ho_Chi_Minh';
var COLS = ['Ngày', 'Giờ', 'Mã lớp', 'Lớp / Level', 'Buổi', 'Giáo viên', 'Phút ghi hình', 'Phút dạy thật',
  'Vào dạy sau (phút)', 'Khoảng trống', 'Tổng trống (phút)', 'Phân bổ nội dung', 'Phát âm (phút)', '% GV nói',
  'Số HV phát biểu', 'Kết quả máy', 'Lý do', 'Chị duyệt', 'Tiền phạt', 'Ghi chú', 'Link record', 'Link notes', 'docId', 'Kiểm lúc'];
var DUYET = ['', 'Đồng ý kết quả', 'Bỏ qua (có lý do)', 'Phạt'];

function props_() { return PropertiesService.getScriptProperties(); }
function ss_() { return SpreadsheetApp.openById(props_().getProperty('SHEET_ID')); }

/* ---------------- CÀI ĐẶT ---------------- */
function setup() {
  var id = props_().getProperty('SHEET_ID'), ss;
  if (id) { ss = SpreadsheetApp.openById(id); }
  else {
    ss = SpreadsheetApp.create('LEC · Kiểm tra buổi dạy GV');
    ss.setSpreadsheetLocale('vi_VN'); ss.setSpreadsheetTimeZone(TZ);
    props_().setProperty('SHEET_ID', ss.getId());
  }
  var sh = ss.getSheetByName('BUỔI DẠY') || ss.getSheets()[0].setName('BUỔI DẠY');
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold').setBackground('#F6F0FC').setFontColor('#3B0260');
    sh.getRange(2, COLS.indexOf('Chị duyệt') + 1, 2000, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(DUYET.slice(1), true).setAllowInvalid(false).build());
  }
  var st = ss.getSheetByName('CÀI ĐẶT');
  if (!st) {
    st = ss.insertSheet('CÀI ĐẶT');
    st.getRange(1, 1, 8, 3).setValues([
      ['Thiết lập', 'Giá trị', 'Giải thích'],
      ['Phút dạy tối thiểu', 85, 'Dưới mức này: ❌ Không đạt (thiếu giờ). Lớp có thời lượng khác thì ghi ở tab LỚP.'],
      ['Dung sai thiếu giờ (phút)', 3, 'Thiếu ít hơn mức này vẫn tính đạt'],
      ['Khoảng trống cần xem (phút)', 4, 'Một đoạn không ai nói dài hơn mức này: ⚠️ Cần xem'],
      ['Tổng trống cần xem kỹ (phút)', 12, 'Tổng các đoạn ít lời vượt mức này: ghi rõ để chị mở video xem (lời thoại chỉ ghi tiếng Anh nên không tự phạt)'],
      ['Chế độ', 'Chạy thử', '"Chạy thử" = chỉ báo, chưa tính phạt. Đổi thành "Áp dụng" khi chốt.'],
      ['Số ngày quét lại', 3, 'Mỗi đêm quét notes của N ngày gần nhất (buổi nào đã kiểm thì bỏ qua)'],
      ['Tốc độ nói tối thiểu (từ/phút)', 25, 'Dùng để ước lượng đoạn im lặng giữa 2 mốc lời thoại']]);
    st.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#F6F0FC');
    st.setColumnWidth(1, 230); st.setColumnWidth(3, 520);
  }
  var fl = ss.getSheetByName('ĐỊNH MỨC FLOW');
  if (!fl) {
    fl = ss.insertSheet('ĐỊNH MỨC FLOW');
    fl.getRange(1, 1, 6, 4).setValues([
      ['Phần', 'Từ khóa nhận diện (tiếng Anh, cách nhau dấu phẩy)', 'Tối đa (phút)', 'Tối thiểu (phút)'],
      ['Khởi động', 'warm-up, warm up, greeting, daily routine, small talk, check-in, review previous', 10, ''],
      ['Phát âm', 'pronunciation, phonics, sound, vowel, consonant, stress, intonation, ipa, minimal pair', 15, ''],
      ['Từ vựng & mẫu câu', 'vocabulary, phrase, collocation, structure, grammar, pattern, expression, sentence', '', ''],
      ['Luyện nói', 'speaking, role-play, roleplay, conversation, practice, discussion, presentation, describe, talk about', '', ''],
      ['Tổng kết & BTVN', 'homework, wrap up, wrap-up, summary, recap, assignment, conclude', 10, '']]);
    fl.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#F6F0FC');
    fl.setColumnWidth(2, 560);
  }
  var lp = ss.getSheetByName('LỚP');
  if (!lp) {
    lp = ss.insertSheet('LỚP');
    lp.getRange(1, 1, 1, 4).setValues([['Mã lớp', 'Giáo viên', 'Phút dạy chuẩn (bỏ trống = theo CÀI ĐẶT)', 'Ghi chú']]).setFontWeight('bold').setBackground('#F6F0FC');
    lp.setColumnWidth(3, 300);
  }
  try { ss.addEditor(ADMIN_EMAIL); } catch (e) {}
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'checkNew') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('checkNew').timeBased().atHour(2).everyDays(1).inTimezone(TZ).create();
  Logger.log('Sheet: ' + ss.getUrl());
  return ss.getUrl();
}

/* ---------------- ĐỌC CÀI ĐẶT ---------------- */
function cfg_(ss) {
  var v = ss.getSheetByName('CÀI ĐẶT').getDataRange().getValues(), m = {};
  v.slice(1).forEach(function (r) { m[r[0]] = r[1]; });
  var flow = ss.getSheetByName('ĐỊNH MỨC FLOW').getDataRange().getValues().slice(1).filter(function (r) { return r[0]; })
    .map(function (r) { return {name: String(r[0]), kw: String(r[1]).toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(String),
      max: Number(r[2]) || 0, min: Number(r[3]) || 0}; });
  var cls = {};
  ss.getSheetByName('LỚP').getDataRange().getValues().slice(1).forEach(function (r) {
    if (r[0]) cls[String(r[0]).trim().toUpperCase()] = {teacher: String(r[1] || '').trim(), minutes: Number(r[2]) || 0}; });
  return {minMin: Number(m['Phút dạy tối thiểu']) || 85, tol: Number(m['Dung sai thiếu giờ (phút)']) || 0,
    gapWarn: Number(m['Khoảng trống cần xem (phút)']) || 4, gapFail: Number(m['Tổng trống cần xem kỹ (phút)'] || m['Tổng trống không đạt (phút)']) || 12,
    days: Number(m['Số ngày quét lại']) || 3, wpm: Number(m['Tốc độ nói tối thiểu (từ/phút)']) || 25, flow: flow, cls: cls};
}

/* ---------------- CHẠY HẰNG ĐÊM ---------------- */
function checkNew() { return runSince_(null); }
function resetAndRecheck() {
  var s0 = ss_(); s0.setSpreadsheetLocale('vi_VN'); s0.setSpreadsheetTimeZone(TZ);   // xóa kết quả cũ (giữ cột Chị duyệt nếu đã điền thì KHÔNG xóa) rồi quét lại 7 ngày
  var sh = ss_().getSheetByName('BUỔI DẠY'), n = sh.getLastRow();
  if (n > 1) { var v = sh.getRange(2, 1, n - 1, COLS.length).getValues(); if (!v.some(function (r) { return r[COLS.indexOf('Chị duyệt')] || r[COLS.indexOf('Ghi chú')]; })) sh.deleteRows(2, n - 1); }
  return checkLastDays(7);
}
function quet13Ngay() { return checkLastDays(13); }
function checkLastDays(n) { return runSince_(n || 7); }   // chạy tay khi cần quét lại nhiều ngày

function runSince_(nDays) {
  var ss = ss_(), sh = ss.getSheetByName('BUỔI DẠY'), c = cfg_(ss), t0 = Date.now();
  var done = {};
  var ids = sh.getLastRow() > 1 ? sh.getRange(2, COLS.indexOf('docId') + 1, sh.getLastRow() - 1, 1).getValues() : [];
  ids.forEach(function (r) { if (r[0]) done[r[0]] = 1; });
  var since = new Date(Date.now() - (nDays || c.days) * 86400000);
  var q = "title contains 'Notes by Gemini' and mimeType = 'application/vnd.google-apps.document' and trashed = false and modifiedDate > '" +
    Utilities.formatDate(since, 'UTC', "yyyy-MM-dd'T'HH:mm:ss") + "'";
  var it = DriveApp.searchFiles(q), rows = [], n = 0, skip = 0;
  while (it.hasNext() && Date.now() - t0 < 300000) {
    var f = it.next();
    if (done[f.getId()]) { skip++; continue; }
    try { var row = analyze_(f, c); if (row) { rows.push(row); n++; } }
    catch (e) { Logger.log('Lỗi ' + f.getName() + ': ' + e); }
  }
  // Buổi có video nhưng KHÔNG có Notes by Gemini: chỉ đo được thời lượng ghi hình
  var vq = "mimeType contains 'video/' and trashed = false and modifiedDate > '" + Utilities.formatDate(since, 'UTC', "yyyy-MM-dd'T'HH:mm:ss") + "'";
  var vit = DriveApp.searchFiles(vq);
  while (vit.hasNext() && Date.now() - t0 < 320000) {
    var v = vit.next();
    if (done[v.getId()] || v.getSize() < 30 * 1048576) continue;
    if (hasNotes_(v)) continue;
    try { rows.push(videoOnly_(v, c)); n++; } catch (e) { Logger.log('Lỗi video ' + v.getName() + ': ' + e); }
  }
  if (rows.length) {
    rows.sort(function (a, b) { return (a[0] - b[0]) || String(a[1]).localeCompare(String(b[1])); });
    var r0 = sh.getLastRow() + 1;
    sh.getRange(r0, 1, rows.length, COLS.length).setValues(rows);
    sh.getRange(r0, 1, rows.length, 1).setNumberFormat('dd/MM/yyyy');
  }
  Logger.log('Đã kiểm ' + n + ' buổi mới, bỏ qua ' + skip + ' buổi đã kiểm.');
  return n;
}

/* ---------------- BUỔI CHỈ CÓ VIDEO ---------------- */
function hasNotes_(v) {
  var m = v.getName().match(/20\d\d\/\d\d\/\d\d \d\d:\d\d/);
  var par = v.getParents(); if (!par.hasNext()) return false;
  var it = par.next().searchFiles("title contains 'Notes by Gemini' and trashed = false");
  while (it.hasNext()) { var nm = it.next().getName(); if (!m || nm.indexOf(m[0]) >= 0) return true; }
  return false;
}
function videoOnly_(v, c) {
  var title = v.getName().replace(/\s*-\s*Rec(ording)?.*$/i, '');
  var dm = title.match(/(20\d\d)\/(\d\d)\/(\d\d)\s+(\d\d):(\d\d)/);
  var dc = v.getDateCreated();
  var d = dm ? new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3])) : new Date(dc.getTime());
  var tm = dm ? "'" + dm[4] + ':' + dm[5] : "'" + Utilities.formatDate(dc, TZ, 'HH:mm');
  var name0 = title.replace(/^\[Lucina English\]\s*/i, '').replace(/^\[LEC\]\s*/i, '').replace(/\s*-\s*20\d\d\/\d\d\/\d\d.*$/, '').trim();
  var codeM = name0.match(/\b(L\d{2,4}|CAK\d+|[A-Z]{2,5}\d{2,4})\b/i), code = codeM ? codeM[1].toUpperCase() : '';
  var dayM = name0.match(/\b(?:Day|Buổi|Lesson)\s*(\d+)/i);
  var tM = name0.match(/teacher\s+([A-Za-zÀ-ỹ]+)/i);
  var cl = c.cls[code] || {};
  if (!cl.minutes) { var hay = (code + ' ' + name0).toUpperCase(); Object.keys(c.cls).forEach(function (k) { if (!cl.minutes && c.cls[k].minutes && !/\d/.test(k) && hay.indexOf(k) >= 0) cl = {teacher: '', minutes: c.cls[k].minutes}; }); }
  var teacher = cl.teacher || (tM ? tM[1].charAt(0).toUpperCase() + tM[1].slice(1).toLowerCase() : '');
  var lv = name0.replace(/\[|\]/g, '').replace(code, '').replace(/[-–]\s*(Day|Buổi|Lesson)\s*\d+/i, '').replace(/teacher\s+\S+/i, '').replace(/\(recurring\)/i, '').replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
  var recMin = '';
  try {
    var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + v.getId() + '?fields=videoMediaMetadata',
      {headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}, muteHttpExceptions: true});
    var md = JSON.parse(r.getContentText()).videoMediaMetadata; if (md && md.durationMillis) recMin = Math.round(md.durationMillis / 60000);
  } catch (e) {}
  var need = cl.minutes || c.minMin, reasons = ['Không có Notes by Gemini: chỉ đo được thời lượng ghi hình, chưa kiểm flow/khoảng trống'], level = 1;
  if (recMin !== '' && recMin < need - c.tol) { reasons.unshift('Thiếu giờ: ghi hình ' + recMin + "'/" + need + "'"); level = 2; }
  if (recMin === '') reasons.push('Video chưa xử lý xong, chưa đọc được thời lượng');
  return [d, tm, code, lv, dayM ? dayM[1] : '', teacher, recMin, '', '', '', '', '', '', '', '',
    ['✅ Đạt', '⚠️ Cần xem', '❌ Không đạt'][level], reasons.join('; '), '', '', '', v.getUrl(), '', v.getId(), Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm')];
}

/* ---------------- PHÂN TÍCH 1 BUỔI ---------------- */
function hms_(s) { var p = s.split(':').map(Number); return p[0] * 3600 + p[1] * 60 + p[2]; }
function mmss_(sec) { sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
function words_(s) { return (String(s).match(/\S+/g) || []).length; }

function analyze_(f, c) {
  var title = f.getName().replace(/\s*-\s*Notes by Gemini\s*$/, '');
  var doc = DocumentApp.openById(f.getId()), tabs = doc.getTabs(), tr = '', full = '';
  tabs.forEach(function (t) {
    var name = t.getTitle().toLowerCase(), body = t.asDocumentTab().getBody().getText();
    if (name.indexOf('transcript') >= 0) tr = body; else if (name.indexOf('full') >= 0 || name === 'notes') full = body;
  });
  if (!full) tabs.forEach(function (t) { if (!full && t.getTitle().toLowerCase().indexOf('transcript') < 0) full = t.asDocumentTab().getBody().getText(); });
  if (!tr) return null;   // không có lời thoại thì chưa kiểm được

  // --- thông tin buổi từ tiêu đề ---
  var dm = title.match(/(20\d\d)\/(\d\d)\/(\d\d)\s+(\d\d):(\d\d)/);
  var dateStr = dm ? new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3])) : new Date(f.getDateCreated().getTime());
  var timeStr = dm ? "'" + dm[4] + ':' + dm[5] : '';
  var name0 = title.replace(/^\[Lucina English\]\s*/i, '').replace(/\s*-\s*20\d\d\/\d\d\/\d\d.*$/, '').trim();
  var codeM = name0.match(/\b(L\d{2,4}|CAK\d+|[A-Z]{2,5}\d{2,4})\b/i);
  var code = codeM ? codeM[1].toUpperCase() : '';
  var dayM = name0.match(/\b(?:Day|Buổi|Lesson)\s*(\d+)/i);
  var lv = name0.replace(/\[|\]/g, '').replace(code, '').replace(/[-–]\s*(Day|Buổi|Lesson)\s*\d+/i, '').replace(/teacher\s+\S+/i, '').replace(/\(recurring\)/i, '')
    .replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
  var tM = name0.match(/teacher\s+([A-Za-zÀ-ỹ]+)/i);
  var cl = c.cls[code] || {};
  if (!cl.minutes) {   // dòng LỚP ghi từ khóa (vd CAK, KIDS) áp cho mọi lớp có từ đó trong mã/tên lịch
    var hay = (code + ' ' + name0).toUpperCase();
    Object.keys(c.cls).forEach(function (k) { if (!cl.minutes && c.cls[k].minutes && !/\d/.test(k) && hay.indexOf(k) >= 0) cl = {teacher: cl.teacher || '', minutes: c.cls[k].minutes}; });
  }
  var teacher = cl.teacher || (tM ? tM[1].charAt(0).toUpperCase() + tM[1].slice(1).toLowerCase() : '');

  // --- lời thoại: các khối theo mốc thời gian ---
  var lines = tr.split('\n'), blocks = [], cur = null;
  lines.forEach(function (ln) {
    ln = ln.trim();
    if (/^\d\d:\d\d:\d\d$/.test(ln)) { cur = {t: hms_(ln), w: 0, tw: 0}; blocks.push(cur); return; }
    if (!cur || !ln) return;
    var m = ln.match(/^([^:]{1,60}):\s*(.*)$/); if (!m) return;
    var w = words_(m[2]); cur.w += w;
    if (/lucina|teacher|giáo viên|\bgv\b/i.test(m[1])) cur.tw += w;
    else { cur.st = cur.st || {}; cur.st[m[1].trim()] = 1; }
  });
  if (!blocks.length) return null;
  var first = blocks[0].t, lastB = blocks[blocks.length - 1];
  var end = lastB.t + Math.min(300, lastB.w / c.wpm * 60);
  var teachMin = (end - first) / 60;
  var gaps = [], gapSum = 0, totW = 0, tW = 0, studs = {};
  blocks.forEach(function (b, i) {
    totW += b.w; tW += b.tw; Object.keys(b.st || {}).forEach(function (k) { studs[k] = 1; });
    if (i === blocks.length - 1) return;
    var span = blocks[i + 1].t - b.t, talk = b.w / c.wpm * 60, idle = span - talk;
    if (idle >= c.gapWarn * 60) { gaps.push(mmss_(b.t + talk) + '–' + mmss_(blocks[i + 1].t) + ' (' + Math.round(idle / 60) + "')"); gapSum += idle / 60; }
  });

  // --- video: thời lượng ghi hình + link ---
  var recMin = '', recUrl = '';
  var par = f.getParents();
  if (par.hasNext()) {
    var fo = par.next(), vs = fo.searchFiles("mimeType contains 'video/' and trashed = false"), best = null;
    var base = title.replace(/\s*-\s*20\d\d\/.*$/, '');
    while (vs.hasNext()) { var v = vs.next(); if (v.getName().indexOf(dm ? dm[0] : base) >= 0 || !best) best = v; if (dm && v.getName().indexOf(dm[0]) >= 0) { best = v; break; } }
    if (best) {
      recUrl = best.getUrl();
      try {
        var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + best.getId() + '?fields=videoMediaMetadata',
          {headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}, muteHttpExceptions: true});
        var md = JSON.parse(r.getContentText()).videoMediaMetadata;
        if (md && md.durationMillis) recMin = Math.round(md.durationMillis / 60000);
      } catch (e) {}
    }
  }

  // --- phân bổ nội dung theo Full notes (các đoạn chi tiết có mốc giờ) ---
  var secs = [];
  full.split('\n').forEach(function (p) {
    var m = p.match(/^(.{3,120}?):\s+(.+)$/), ts = p.match(/\((\d\d:\d\d:\d\d)\)/);
    if (m && ts) secs.push({t: hms_(ts[1]), txt: (m[1] + ' ' + m[1] + ' ' + m[2]).toLowerCase()});
  });
  secs.sort(function (a, b) { return a.t - b.t; });
  var alloc = {}, order = [];
  secs.forEach(function (s, i) {
    var nxt = i < secs.length - 1 ? secs[i + 1].t : end, dur = Math.max(0, (nxt - s.t) / 60), cat = 'Khác', best = 0;
    c.flow.forEach(function (fl) {
      var hit = 0; fl.kw.forEach(function (k) { if (k && s.txt.indexOf(k) >= 0) hit++; });
      if (hit > best) { best = hit; cat = fl.name; }
    });
    if (!(cat in alloc)) { alloc[cat] = 0; order.push(cat); }
    alloc[cat] += dur;
  });
  var allocTxt = order.map(function (k) { return k + ' ' + Math.round(alloc[k]) + "'"; }).join(' · ');
  var pron = Math.round(alloc['Phát âm'] || 0);

  // --- kết luận ---
  var need = cl.minutes || c.minMin, reasons = [], level = 0;
  if (teachMin < need - c.tol) { reasons.push('Thiếu giờ: dạy ' + Math.round(teachMin) + "'/" + need + "'"); level = 2; }
  // Lời thoại chỉ ghi tiếng Anh: đoạn GV giảng tiếng Việt cũng có thể trông như "trống",
  // nên khoảng trống chỉ báo ⚠️ để chị mở video xem, không tự kết luận Không đạt.
  if (gapSum >= c.gapFail) { reasons.push('Nhiều đoạn ít lời (' + Math.round(gapSum) + "') – xem video"); level = Math.max(level, 1); }
  else if (gaps.length) { reasons.push(gaps.length + ' đoạn ít lời ≥' + c.gapWarn + "'"); level = Math.max(level, 1); }
  if (secs.length >= 3) c.flow.forEach(function (fl) {
    var v = alloc[fl.name] || 0;
    if (fl.max && v > fl.max + 2) { reasons.push(fl.name + ' ' + Math.round(v) + "' (tối đa " + fl.max + "')"); level = Math.max(level, 1); }
    if (fl.min && v < fl.min - 2) { reasons.push(fl.name + ' ' + Math.round(v) + "' (tối thiểu " + fl.min + "')"); level = Math.max(level, 1); }
  });
  if (!recUrl) { reasons.push('Quên record (có notes nhưng không có video)'); level = 2; }
  if (first > 10 * 60) { reasons.push('Bắt đầu nói sau ' + Math.round(first / 60) + "'"); level = Math.max(level, 1); }
  var verdict = ['✅ Đạt', '⚠️ Cần xem', '❌ Không đạt'][level];

  return [dateStr, timeStr, code, lv, dayM ? dayM[1] : '', teacher, recMin, Math.round(teachMin), Math.round(first / 60),
    gaps.join('\n'), Math.round(gapSum), allocTxt, pron, totW ? Math.round(tW / totW * 100) : '', Object.keys(studs).length,
    verdict, reasons.join('; '), '', '', '', recUrl, f.getUrl(), f.getId(), Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm')];
}
