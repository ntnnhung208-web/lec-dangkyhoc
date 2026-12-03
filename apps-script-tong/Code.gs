/** LEC · Trang quản trị tổng (Web chính · E4B · LEC · Phát âm)
 *  Triển khai: Deploy → New deployment → Web app → Execute as: Me · Who has access: Only myself
 *  Đọc 2 Google Sheet có sẵn:
 *   - E4B: 1zL7llZJQ52ZEetgLhaTrPkWXdJ-KeEEAvzxJ57pD1is (tab "Đăng ký", "Lượt truy cập")
 *   - LEC: 12WhYXo8Z088C8ZOh-6AUxlTW2eiEwv2uhI88GyjUrIA (tab "Đăng ký", "Lượt truy cập")
 *  Kênh Web chính / Phát âm nằm trong sheet LEC, tách theo:
 *   - đăng ký: cột course bắt đầu bằng "[Trang chính]" / "[Phát âm 21]"
 *   - lượt truy cập: cột medium = "site:trang-chinh" / "site:phat-am-21"
 */
const OWNER = 'ntn.nhung208@gmail.com';
const SRC = {
  e4b: {id: '1zL7llZJQ52ZEetgLhaTrPkWXdJ-KeEEAvzxJ57pD1is',
        statuses: ['Mới đăng ký','Đã liên hệ','Đã thanh toán & kích hoạt','Không mua','Trùng']},
  lec: {id: '12WhYXo8Z088C8ZOh-6AUxlTW2eiEwv2uhI88GyjUrIA',
        statuses: ['Mới đăng ký','Đã liên hệ','Đã thanh toán','Đang học','Dừng học','Đã hủy','Trùng']},
};
function fmt_(v){ return v instanceof Date ? Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', "yyyy-MM-dd'T'HH:mm:ss") : v; }
function now_(){ return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', "yyyy-MM-dd'T'HH:mm:ss"); }
function read_(sheetId, name){
  const s = SpreadsheetApp.openById(sheetId).getSheetByName(name);
  if (!s) return {cols: [], rows: []};
  const v = s.getDataRange().getValues(), cols = (v.shift() || []).map(String);
  return {cols, rows: v.filter(r => r.some(x => x !== '' && x != null)).map((r, i) => {
    const o = {_row: i + 2}; cols.forEach((c, j) => o[c] = fmt_(r[j])); return o; })};
}
function chanOfLead_(r){
  const c = String(r.course || '');
  if (r.mode === 'tai-lieu') return 'tailieu';
  if (c.indexOf('[Trang chính]') === 0) return 'web';
  if (c.indexOf('[Phát âm 21]') === 0) return 'phatam';
  return 'lec';
}
// Tài liệu tặng (trang chính /tai-lieu/): course = "[Trang chính] Tài liệu: X · Mục tiêu: Y · Link bình luận: Z"
const TL_ST_ = ['Mới đăng ký','Đã liên hệ','Đã tư vấn','Đã mua khóa','Không quan tâm','Trùng'];
function tlReg_(r){
  const c = String(r.course || '').replace(/^\[Trang chính\]\s*/, '');
  const g = (re) => { const m = c.match(re); return m ? m[1].trim() : ''; };
  return {id: r.id, createdAt: r.createdAt, name: r.name, phone: r.phone, email: r.email,
    product: g(/Tài liệu:\s*(.*?)(?:\s·\sMục tiêu:|$)/) || c, goal: g(/Mục tiêu:\s*(.*?)(?:\s·\sLink bình luận:|$)/), fb: g(/Link bình luận:\s*(\S+)/),
    source: r.source || r.click || r.referrer || '', status: r.status || 'Mới đăng ký', note: r.note, updatedAt: r.updatedAt};
}
function chanOfVisit_(r){
  const m = String(r.medium || '');
  if (r.campaign === 'tai-lieu') return 'tailieu';
  if (m === 'site:trang-chinh') return 'web';
  if (m === 'site:phat-am-21') return 'phatam';
  return 'lec';
}
// Vận hành GV: sheet kết quả kiểm tra buổi dạy (tạo bởi Apps Script trên tài khoản teachers, chia sẻ cho OWNER)
const GV_SHEET = '1d-bcFdEOzUu00MjJPjlC5IDhNNutADXwdbcARX0Iouw';
const GV_EDIT = {duyet: 'Chị duyệt', phat: 'Tiền phạt', note: 'Ghi chú'};
function gvDay_(v){
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  const m = String(v || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(v || '').slice(0, 10);
}
function gvTime_(v){ return v instanceof Date ? Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'HH:mm') : String(v || ''); }
function readGv_(){
  const ss = SpreadsheetApp.openById(GV_SHEET), sh = ss.getSheetByName('BUỔI DẠY');
  const v = sh.getDataRange().getValues(), cols = (v.shift() || []).map(String), k = n => cols.indexOf(n);
  let mode = '';
  try { const st = ss.getSheetByName('CÀI ĐẶT').getDataRange().getValues(); st.forEach(r => { if (r[0] === 'Chế độ') mode = String(r[1]); }); } catch (e) {}
  const map = {};
  try { ss.getSheetByName('LỚP').getDataRange().getValues().slice(1).forEach(r => { if (r[0] && r[1]) map[String(r[0]).trim().toUpperCase()] = String(r[1]).trim(); }); } catch (e) {}
  const rows = v.filter(r => r[k('docId')]).map(r => ({
    id: r[k('docId')], day: gvDay_(r[k('Ngày')]), time: gvTime_(r[k('Giờ')]), code: r[k('Mã lớp')], lv: r[k('Lớp / Level')], buoi: r[k('Buổi')],
    gv: r[k('Giáo viên')] || map[String(r[k('Mã lớp')]).toUpperCase()] || '', rec: r[k('Phút ghi hình')], teach: r[k('Phút dạy thật')], late: r[k('Vào dạy sau (phút)')],
    gaps: r[k('Khoảng trống')], gapSum: r[k('Tổng trống (phút)')], alloc: r[k('Phân bổ nội dung')], pron: r[k('Phát âm (phút)')],
    gvTalk: r[k('% GV nói')], hv: r[k('Số HV phát biểu')], kq: r[k('Kết quả máy')], why: r[k('Lý do')],
    duyet: r[k('Chị duyệt')], phat: r[k('Tiền phạt')], note: r[k('Ghi chú')], recUrl: r[k('Link record')], notesUrl: r[k('Link notes')]}));
  return {ok: true, mode: mode || 'Chạy thử', sheetUrl: ss.getUrl(), rows: rows};
}
function gvUpdate_(b){
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.openById(GV_SHEET).getSheetByName('BUỔI DẠY');
    const v = sh.getDataRange().getValues(), cols = v[0].map(String), ki = cols.indexOf('docId');
    const i = v.findIndex((r, j) => j > 0 && r[ki] === b.id);
    if (i < 1) return {ok: false, error: 'Không tìm thấy buổi dạy.'};
    Object.keys(b.fields || {}).forEach(f => {
      const c = cols.indexOf(GV_EDIT[f]); if (c < 0) return;
      sh.getRange(i + 1, c + 1).setValue(f === 'phat' ? (Number(String(b.fields[f]).replace(/[^\d]/g, '')) || '') : String(b.fields[f]).slice(0, 2000));
    });
    return {ok: true};
  } finally { lock.releaseLock(); }
}

const PAID_ = /thanh toán|kích hoạt|Đang học/;
function isOwner_(){ return String(Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || '').toLowerCase() === OWNER; }

function doGet(e){
  if (!isOwner_()) return HtmlService.createHtmlOutput('Tài khoản này không có quyền.');
  if (e && e.parameter && e.parameter.view === 'data') return data_();
  return page_(HtmlService.createHtmlOutputFromFile('Admin').getContent());
}

// Nhúng sẵn dữ liệu vào trang để mở được cả khi Chrome đăng nhập nhiều tài khoản Google
// (google.script.run hay lỗi khi tài khoản chủ không phải tài khoản mặc định).
function page_(html){
  let boot;
  try { boot = list_(); } catch (err) { boot = {ok: false, error: String(err)}; }
  const js = '<script>window.BOOT=' + JSON.stringify(boot).replace(/</g, '\\u003c') +
    ';window.EXEC=' + JSON.stringify(ScriptApp.getService().getUrl()) + ';</script>';
  return HtmlService.createHtmlOutput(html.replace('</head>', js + '</head>'))
    .setTitle('Quản trị tổng · Lucina English Class')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Tự làm mới: trang quản trị mở ngầm ?view=data trong iframe ẩn, dữ liệu gửi về trang bằng postMessage (chỉ cùng origin).
// E4B: gộp 'Đã thanh toán' và 'Đã kích hoạt' thành một trạng thái.
function e4bSt_(v){ v = String(v || ''); return !v ? 'Mới đăng ký' : /^Đã (thanh toán|kích hoạt)$/.test(v) ? 'Đã thanh toán & kích hoạt' : v; }

function data_(){
  let d;
  try { d = list_(); } catch (err) { d = {ok: false, error: String(err)}; }
  const js = '<script>try{parent.parent.postMessage({lecAdmin:1,data:' + JSON.stringify(d).replace(/</g, '\\u003c') + '},location.origin)}catch(e){}</script>';
  return HtmlService.createHtmlOutput(js).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Dự phòng khi google.script.run lỗi: trang gửi form POST (action, b) vào đây.
function doPost(e){
  const p = (e && e.parameter) || {};
  let b = {};
  try { b = JSON.parse(p.b || '{}'); } catch (err) {}
  const r = api(p.action || '', b);
  return HtmlService.createHtmlOutput(r && r.ok ? 'ok' : 'error');
}

function api(action, b){
  if (!isOwner_()) return {ok: false, error: 'Tài khoản này không có quyền.'};
  b = b || {};
  if (action === 'list') return list_();
  if (action === 'update') return update_(b);
  if (action === 'gvUpdate') return gvUpdate_(b);
  return {ok: false, error: 'Yêu cầu không hợp lệ.'};
}

function list_(){
  const out = {ok: true, now: now_(), channels: {web: {regs: [], visits: []}, e4b: {regs: [], visits: []}, lec: {regs: [], visits: []}, phatam: {regs: [], visits: []}, tailieu: {regs: [], visits: []}},
    statuses: {web: SRC.lec.statuses, e4b: SRC.e4b.statuses, lec: SRC.lec.statuses, phatam: SRC.lec.statuses, tailieu: TL_ST_}};
  // E4B
  read_(SRC.e4b.id, 'Đăng ký').rows.forEach(r => out.channels.e4b.regs.push({
    id: r.id, createdAt: r.createdAt, name: r.name, phone: r.phone, email: r.email,
    product: [r.plan, r.level].filter(Boolean).join(' · '), amount: r.price, code: r.orderCode,
    source: r.source, status: e4bSt_(r.status), note: r.note, paid: r.paidReportedAt, paidAt: r.paidReportedAt || '', updatedAt: r.updatedAt}));
  read_(SRC.e4b.id, 'Lượt truy cập').rows.forEach(r => out.channels.e4b.visits.push({day: String(r.day).slice(0, 10), source: r.source || ''}));
  // LEC (+ Web chính, Phát âm)
  read_(SRC.lec.id, 'Đăng ký').rows.forEach(r => {
    const ch = chanOfLead_(r);
    if (ch === 'tailieu') { out.channels.tailieu.regs.push(tlReg_(r)); return; }
    out.channels[ch].regs.push({id: r.id, createdAt: r.createdAt, name: r.name, phone: r.phone, email: r.email,
      product: String(r.course || '').replace(/^\[(Trang chính|Phát âm 21)\]\s*/, ''), amount: r.amount, code: r.orderCode,
      source: r.source || r.click || r.referrer || '', status: r.status || 'Mới đăng ký', note: r.note, paid: r.discounted, paidAt: r.paidAt || '', updatedAt: r.updatedAt});
  });
  read_(SRC.lec.id, 'Lượt truy cập').rows.forEach(r => out.channels[chanOfVisit_(r)].visits.push({day: String(r.day).slice(0, 10), source: r.source || r.click || r.referrer || ''}));
  try { out.gv = readGv_(); } catch (err) { out.gv = {ok: false, error: String(err), rows: []}; }
  return out;
}

function update_(b){
  const ch = String(b.channel), key = ch === 'e4b' ? 'e4b' : 'lec';
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const s = SpreadsheetApp.openById(SRC[key].id).getSheetByName('Đăng ký');
    const d = read_(SRC[key].id, 'Đăng ký'), r = d.rows.find(x => x.id === b.id);
    if (!r) return {ok: false, error: 'Không tìm thấy đăng ký.'};
    const f = b.fields || {};
    ['status', 'note'].forEach(c => {
      if (!(c in f)) return;
      const j = d.cols.indexOf(c); if (j < 0) return;
      s.getRange(r._row, j + 1).setValue(String(f[c]).slice(0, 2000));
    });
    // Ghi giờ thanh toán khi chuyển sang trạng thái đã trả tiền (để tính tổng thu theo ngày giờ)
    if ('status' in f && PAID_.test(String(f.status))) {
      const pc = key === 'e4b' ? 'paidReportedAt' : 'paidAt';
      let j = d.cols.indexOf(pc);
      if (j < 0) { j = d.cols.length; s.getRange(1, j + 1).setValue(pc); }
      if (!r[pc]) s.getRange(r._row, j + 1).setValue(now_());
    }
    const u = d.cols.indexOf('updatedAt'); if (u >= 0) s.getRange(r._row, u + 1).setValue(now_());
    return {ok: true};
  } finally { lock.releaseLock(); }
}
