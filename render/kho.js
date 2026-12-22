/* Kho cấu hình mặc định theo khoá thiết bị (32 ký tự hex), để "Đặt mặc định" trên trang đổi được ảnh của phím tắt
   mà không phải cài lại phím tắt.
   - Có biến môi trường UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (hoặc KV_REST_API_URL + KV_REST_API_TOKEN,
     do tích hợp Upstash trên Vercel tạo): lưu vào Redis qua REST, không cần thêm thư viện.
   - Không có: lưu tệp trong data/mac-dinh/ (dùng được với server.js, không dùng được trên Vercel). */
const fs = require('fs'), path = require('path');
const env = n => (process.env[n] || '').trim().replace(/^"|"$/g, ''); // đọc mỗi lần gọi, bỏ dấu nháy nếu dán cả nháy
const cfg = () => ({ url: (env('UPSTASH_REDIS_REST_URL') || env('KV_REST_API_URL')).replace(/\/+$/, ''), token: env('UPSTASH_REDIS_REST_TOKEN') || env('KV_REST_API_TOKEN') });
const coKho = () => { const c = cfg(); return !!(c.url && c.token); };
// Tình trạng kho, không lộ giá trị bí mật: biến nào có, bản triển khai nào đang chạy
const tinhTrang = () => ({ kho: coKho() ? 'redis' : 'tep', KV_REST_API_URL: !!env('KV_REST_API_URL'), KV_REST_API_TOKEN: !!env('KV_REST_API_TOKEN'), UPSTASH_REDIS_REST_URL: !!env('UPSTASH_REDIS_REST_URL'), UPSTASH_REDIS_REST_TOKEN: !!env('UPSTASH_REDIS_REST_TOKEN'), banTrienKhai: (env('VERCEL_GIT_COMMIT_SHA') || env('VERCEL_DEPLOYMENT_ID')).slice(0, 12) || null, moiTruong: env('VERCEL_ENV') || null });
const THU_MUC = path.join(process.env.THU_MUC_MAC_DINH || path.join(__dirname, '..', 'data', 'mac-dinh'));
const KHOA = /^[0-9a-f]{32}$/, TOI_DA = 900e3; // gói Upstash miễn phí nhận tối đa khoảng 1 MB mỗi lệnh
const loi = (code, msg) => Object.assign(new Error(msg), { code });
async function redis(cmd) {
  const { url, token } = cfg();
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw loi(502, 'Kho Redis báo lỗi: ' + (j.error || r.status)); return j.result;
}
const CHUNG = 'chung'; // mặc định chung của cả máy chủ, dùng cho mọi phím tắt (kể cả bản cũ không có mã)
async function doc(k) {
  if (k !== CHUNG && !KHOA.test(k)) return null;
  if (coKho()) { const v = await redis(['GET', 'lv:' + k]); return v ? JSON.parse(v) : null; }
  const f = path.join(THU_MUC, k + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
}
async function ghi(k, text) {
  if (!KHOA.test(k)) throw loi(400, 'Khoá không hợp lệ');
  if (text.length > TOI_DA) throw loi(413, 'Cấu hình quá lớn (nhiều ảnh riêng). Bớt ảnh tải lên rồi thử lại.');
  const o = JSON.parse(text); if (!o || typeof o !== 'object' || Array.isArray(o)) throw loi(400, 'Cấu hình không hợp lệ');
  // Ghi cả theo mã lẫn mặc định chung: phím tắt cũ không mang mã cũng nhận ảnh mới
  if (coKho()) { await redis(['SET', 'lv:' + k, text]); return redis(['SET', 'lv:' + CHUNG, text]); }
  try { fs.mkdirSync(THU_MUC, { recursive: true }); fs.writeFileSync(path.join(THU_MUC, k + '.json'), text); fs.writeFileSync(path.join(THU_MUC, CHUNG + '.json'), text); }
  catch (e) { const t = tinhTrang(); throw loi(501, `Máy chủ chưa có kho lưu mặc định (bản đang chạy: ${t.banTrienKhai || 'không rõ'}, KV_REST_API_URL ${t.KV_REST_API_URL ? 'có' : 'chưa có'}, KV_REST_API_TOKEN ${t.KV_REST_API_TOKEN ? 'có' : 'chưa có'}). Đã thêm Upstash thì vào Deployments và bấm Redeploy để bản mới nhận biến môi trường.`); }
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
// POST /api/macdinh?k=<khoá>: thân là JSON cấu hình. GET trả về cấu hình đang lưu.
async function xuLyMacDinh(req, res) {
  const k = new URL(req.url, 'http://x').searchParams.get('k') || '', gui = (code, o) => { res.writeHead(code, { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  try {
    if (req.method === 'GET' && !k) return gui(200, tinhTrang()); // mở /api/macdinh để xem kho đã nhận chưa
    if (req.method === 'GET') { const c = await doc(k); return c ? gui(200, c) : gui(404, { loi: 'Chưa đặt mặc định' }); }
    if (req.method !== 'POST') return gui(405, { loi: 'Chỉ nhận GET, POST' });
    let s = ''; for await (const d of req) { s += d; if (s.length > TOI_DA * 1.5) break; }
    if (!s && req.body) s = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body);
    await ghi(k, s.trim()); gui(200, { ok: true, kho: coKho() ? 'redis' : 'tep' });
  } catch (e) { gui(e.code >= 400 && e.code < 600 ? e.code : 400, { loi: e.message }); }
}
const docChung = () => doc(CHUNG).catch(() => null);
module.exports = { doc, docChung, ghi, xuLyMacDinh };
