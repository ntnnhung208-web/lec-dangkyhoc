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
        statuses: ['Mới đăng ký','Đã liên hệ','Đã thanh toán','Đã kích hoạt','Không mua']},
  lec: {id: '12WhYXo8Z088C8ZOh-6AUxlTW2eiEwv2uhI88GyjUrIA',
        statuses: ['Mới đăng ký','Đã liên hệ','Đã thanh toán','Đang học','Dừng học','Đã hủy']},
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
  if (c.indexOf('[Trang chính]') === 0) return 'web';
  if (c.indexOf('[Phát âm 21]') === 0) return 'phatam';
  return 'lec';
}
function chanOfVisit_(r){
  const m = String(r.medium || '');
  if (m === 'site:trang-chinh') return 'web';
  if (m === 'site:phat-am-21') return 'phatam';
  return 'lec';
}
const PAID_ = /thanh toán|kích hoạt|Đang học/;
function isOwner_(){ return String(Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || '').toLowerCase() === OWNER; }

function doGet(){
  if (!isOwner_()) return HtmlService.createHtmlOutput('Tài khoản này không có quyền.');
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
  return {ok: false, error: 'Yêu cầu không hợp lệ.'};
}

function list_(){
  const out = {ok: true, now: now_(), channels: {web: {regs: [], visits: []}, e4b: {regs: [], visits: []}, lec: {regs: [], visits: []}, phatam: {regs: [], visits: []}},
    statuses: {web: SRC.lec.statuses, e4b: SRC.e4b.statuses, lec: SRC.lec.statuses, phatam: SRC.lec.statuses}};
  // E4B
  read_(SRC.e4b.id, 'Đăng ký').rows.forEach(r => out.channels.e4b.regs.push({
    id: r.id, createdAt: r.createdAt, name: r.name, phone: r.phone, email: r.email,
    product: [r.plan, r.level].filter(Boolean).join(' · '), amount: r.price, code: r.orderCode,
    source: r.source, status: r.status || 'Mới đăng ký', note: r.note, paid: r.paidReportedAt, paidAt: r.paidReportedAt || '', updatedAt: r.updatedAt}));
  read_(SRC.e4b.id, 'Lượt truy cập').rows.forEach(r => out.channels.e4b.visits.push({day: String(r.day).slice(0, 10), source: r.source || ''}));
  // LEC (+ Web chính, Phát âm)
  read_(SRC.lec.id, 'Đăng ký').rows.forEach(r => {
    const ch = chanOfLead_(r);
    out.channels[ch].regs.push({id: r.id, createdAt: r.createdAt, name: r.name, phone: r.phone, email: r.email,
      product: String(r.course || '').replace(/^\[(Trang chính|Phát âm 21)\]\s*/, ''), amount: r.amount, code: r.orderCode,
      source: r.source || r.click || r.referrer || '', status: r.status || 'Mới đăng ký', note: r.note, paid: r.discounted, paidAt: r.paidAt || '', updatedAt: r.updatedAt});
  });
  read_(SRC.lec.id, 'Lượt truy cập').rows.forEach(r => out.channels[chanOfVisit_(r)].visits.push({day: String(r.day).slice(0, 10), source: r.source || r.click || r.referrer || ''}));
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
