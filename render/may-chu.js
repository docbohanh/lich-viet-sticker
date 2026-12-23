/* Phục vụ /api/anh?id=<ID cấu hình>&k=<khoá mặc định>&ngay=yyyy-mm-dd cho phím tắt. Dùng chung cho server.js và Vercel. */
const { anh, parse } = require('./anh.js'), kho = require('./kho.js');
const BASE = process.env.KHO || 'https://fabcd7cf-396c-4b58-811b-922029ca5772.frame.claudeusercontent.com';
const cache = new Map(), fs = require('fs'), path = require('path'), crypto = require('crypto');
const THU_MUC = process.env.THU_MUC || path.join(__dirname, '..', 'data', 'cau-hinh'); // mẫu lưu từ trang chạy local
function luu(text) { // trả về ID 32 ký tự của tệp cấu hình
  const o = JSON.parse(text); if (!o || typeof o !== 'object' || text.length > 8e6) throw new Error('cấu hình không hợp lệ');
  const id = crypto.createHash('md5').update(text).digest('hex'); fs.mkdirSync(THU_MUC, { recursive: true }); fs.writeFileSync(path.join(THU_MUC, id + '.json'), text); return id;
}
async function layCauHinh(id) { // tệp cấu hình trên artifact; mẫu cũ có dạng danh mục ảnh kèm _cauHinh
  if (!id) return {};
  const mau = await kho.docMau(id).catch(() => null); if (mau) return mau; // mẫu trên máy chủ có thể được sửa: không giữ trong bộ nhớ đệm
  if (cache.has(id)) return cache.get(id);
  const get = async k => {
    const f = path.join(THU_MUC, k + '.json'); if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8')); const r = await fetch(`${BASE}/_blob/${k}`); if (!r.ok) throw new Error('không tìm thấy cấu hình ' + k); return r.json(); };
  let c = await get(id); if (/^[0-9a-f]{32}$/.test(c._cauHinh || '')) c = await get(c._cauHinh);
  cache.set(id, c); if (cache.size > 200) cache.delete(cache.keys().next().value); return c;
}
const homNay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
// Đọc thân yêu cầu POST: phím tắt gửi kèm cả cấu hình khi máy chủ không có kho lưu mẫu (như Vercel)
async function docThan(req) {
  if (req.method !== 'POST') return '';
  let s = ''; for await (const d of req) { s += d; if (s.length > 4.4e6) throw new Error('cấu hình quá lớn'); }
  if (!s && req.body) s = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body);
  return s.trim();
}
// Lỗi: trình duyệt thấy chữ để dò lỗi; phím tắt nhận thân rỗng (không có gì để biến thành ảnh), lý do nằm ở header X-Loi
function traLoi(req, res, code, text) {
  const html = /text\/html/.test((req && req.headers && req.headers.accept) || '');
  res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Loi': encodeURIComponent(text.slice(0, 300)), 'Access-Control-Allow-Origin': '*' });
  res.end(html ? text : '');
}
async function xuLy(url, res, req) {
  const q = new URL(url, 'http://x').searchParams, id = (q.get('id') || '').match(/[0-9a-f]{32}/)?.[0] || '', k = (q.get('k') || '').match(/^[0-9a-f]{32}$/)?.[0] || '', ngay = parse(q.get('ngay') || '') ? q.get('ngay') : homNay();
  try {
    // Thứ tự ưu tiên: ID mẫu gán trong phím tắt, rồi mặc định chung (bấm "Đặt mặc định"), rồi cấu hình gửi kèm, rồi mặc định theo mã.
    // Nhờ mặc định chung, phím tắt cũ không gán ID cũng nhận ảnh mới mà không phải cài lại. &rieng=1 bỏ qua mặc định chung.
    const than = req ? await docThan(req) : '', chung = id || q.get('rieng') ? null : await kho.docChung();
    const cfg0 = id ? await layCauHinh(id) : chung || (than ? JSON.parse(than) : k ? (await kho.doc(k) || {}) : {});
    const cfg = await kho.moAnh(cfg0);
    if (!cfg || typeof cfg !== 'object') throw new Error('cấu hình không hợp lệ');
    const buf = await anh({ cfg, ngay, w: q.get('w'), h: q.get('h') });
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': buf.length, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }); res.end(buf);
  } catch (e) { traLoi(req, res, 404, 'Lỗi: ' + e.message); }
}
module.exports = { xuLy, luu, traLoi };
