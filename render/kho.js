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
  const q = new URL(req.url, 'http://x').searchParams, k = q.get('k') || '', h = q.get('anh') || '', gui = (code, o) => { res.writeHead(code, { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  try {
    if (req.method === 'GET' && h) { const v = await docAnh(h); res.writeHead(v ? 200 : 404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, max-age=31536000, immutable' }); return res.end(v || ''); } // một ảnh riêng theo mã băm
    if (req.method === 'GET' && q.get('chung')) { const c = await docChung(); return c ? gui(200, await moAnh(c)) : gui(404, { loi: 'Chưa đặt mặc định' }); } // trang mở ở trình duyệt khác lấy mặc định chung
    if (req.method === 'GET' && !k) return gui(200, tinhTrang()); // mở /api/macdinh để xem kho đã nhận chưa
    if (req.method === 'GET') { const c = await doc(k); return c ? gui(200, c) : gui(404, { loi: 'Chưa đặt mặc định' }); }
    if (req.method !== 'POST') return gui(405, { loi: 'Chỉ nhận GET, POST' });
    let s = ''; for await (const d of req) { s += d; if (s.length > TOI_DA * 1.2) break; }
    if (!s && req.body) s = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body);
    if (h) { await ghiAnh(h, s.trim()); return gui(200, { ok: true }); } // POST ?anh=<mã băm>: một ảnh riêng
    await ghi(k, s.trim()); gui(200, { ok: true, kho: coKho() ? 'redis' : 'tep' });
  } catch (e) { gui(e.code >= 400 && e.code < 600 ? e.code : 400, { loi: e.message }); }
}
const docChung = () => doc(CHUNG).catch(() => null);
/* Ảnh riêng (ảnh tải lên, ảnh nền riêng) lưu tách từng ảnh, khoá là mã băm nội dung, để cấu hình nhỏ gọn.
   Trong cấu hình, images[id] = "kv:<mã băm>". */
const ANH = /^data:image\/(png|jpeg|webp|gif|svg\+xml)[;,]/;
async function ghiAnh(h, text) {
  if (!KHOA.test(h)) throw loi(400, 'Mã ảnh không hợp lệ');
  if (!ANH.test(text)) throw loi(400, 'Không phải ảnh');
  if (text.length > TOI_DA) throw loi(413, 'Một ảnh riêng quá lớn sau khi thu nhỏ. Thử ảnh khác.');
  if (coKho()) return redis(['SET', 'lv:anh:' + h, text]);
  try { fs.mkdirSync(path.join(THU_MUC, 'anh'), { recursive: true }); fs.writeFileSync(path.join(THU_MUC, 'anh', h + '.txt'), text); }
  catch (e) { throw loi(501, 'Máy chủ chưa có kho lưu mặc định.'); }
}
async function docAnh(h) {
  if (!KHOA.test(h)) return null;
  if (coKho()) return redis(['GET', 'lv:anh:' + h]);
  const f = path.join(THU_MUC, 'anh', h + '.txt'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
}
// Thay "kv:<mã>" trong cfg.images bằng ảnh thật trước khi vẽ
async function moAnh(cfg) {
  const im = cfg && cfg.images; if (!im || typeof im !== 'object') return cfg;
  const out = {}; for (const [k, v] of Object.entries(im)) { const m = /^kv:([0-9a-f]{32})$/.exec(v); out[k] = m ? await docAnh(m[1]).catch(() => null) : v; if (!out[k]) delete out[k]; }
  return { ...cfg, images: out };
}
/* Mẫu cấu hình có tên ("Mẫu cấu hình của tôi") khi trang chạy trên máy chủ ảnh: lưu theo ID = md5 nội dung,
   để phím tắt gán ID mẫu tải đúng ảnh của mẫu (ID mẫu được ưu tiên hơn mặc định chung). */
async function ghiMau(text, giuId = '') { // giuId: sửa mẫu, ghi đè đúng ID cũ để phím tắt đang dùng ID tự đổi theo
  if (text.length > TOI_DA) throw loi(413, 'Mẫu quá lớn. Ảnh riêng phải gửi tách trước.');
  const o = JSON.parse(text); if (!o || typeof o !== 'object' || Array.isArray(o)) throw loi(400, 'Cấu hình không hợp lệ');
  const id = KHOA.test(giuId) ? giuId : require('crypto').createHash('md5').update(text).digest('hex');
  if (coKho()) { await redis(['SET', 'lv:mau:' + id, text]); return id; }
  try { fs.mkdirSync(path.join(THU_MUC, 'mau'), { recursive: true }); fs.writeFileSync(path.join(THU_MUC, 'mau', id + '.json'), text); return id; }
  catch (e) { throw loi(501, 'Máy chủ chưa có kho lưu mẫu.'); }
}
async function docMau(id) {
  if (!KHOA.test(id)) return null;
  if (coKho()) { const v = await redis(['GET', 'lv:mau:' + id]); return v ? JSON.parse(v) : null; }
  const f = path.join(THU_MUC, 'mau', id + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
}
// POST /api/cauhinh: thân là JSON mẫu (ảnh riêng đã thay bằng "kv:<mã>"), trả về { id }
async function xuLyMau(req, res) {
  const gui = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    if (req.method === 'GET') { // GET ?id=<ID>: mẫu với ảnh riêng đã ghép lại, để trang mở lại được mẫu
      const c = await docMau(new URL(req.url, 'http://x').searchParams.get('id') || ''); return c ? gui(200, await moAnh(c)) : gui(404, { loi: 'Không có mẫu này' });
    }
    if (req.method !== 'POST') return gui(405, { loi: 'Chỉ nhận GET, POST' });
    let t = ''; for await (const d of req) { t += d; if (t.length > TOI_DA * 1.2) break; }
    if (!t && req.body) t = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body);
    gui(200, { id: await ghiMau(t.trim(), new URL(req.url, 'http://x').searchParams.get('id') || '') });
  } catch (e) { gui(e.code >= 400 && e.code < 600 ? e.code : 400, { loi: e.message }); }
}
/* Danh sách "Mẫu cấu hình của tôi" (chỉ tên, ID, ghi chú; không có ảnh), để mọi trình duyệt cùng thấy.
   GET /api/mau: mảng mẫu. PUT /api/mau?id=<ID>: lưu một mẫu. DELETE /api/mau?id=<ID>: xoá. */
const DS = 'lv:ds', fDs = () => path.join(THU_MUC, 'ds.json');
const docDsTep = () => { try { return JSON.parse(fs.readFileSync(fDs(), 'utf8')); } catch (e) { return {}; } };
async function xuLyDs(req, res) {
  const q = new URL(req.url, 'http://x').searchParams, id = q.get('id') || '', gui = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    if (req.method === 'GET') {
      let o = {};
      if (coKho()) { const a = await redis(['HGETALL', DS]) || []; for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1]; } else o = docDsTep();
      return gui(200, Object.entries(o).map(([k, v]) => { try { return { ...(typeof v === 'string' ? JSON.parse(v) : v), id: k }; } catch (e) { return null; } }).filter(Boolean));
    }
    if (!KHOA.test(id)) return gui(400, { loi: 'ID không hợp lệ' });
    if (req.method === 'DELETE') { if (coKho()) await redis(['HDEL', DS, id]); else { const o = docDsTep(); delete o[id]; fs.mkdirSync(THU_MUC, { recursive: true }); fs.writeFileSync(fDs(), JSON.stringify(o)); } return gui(200, { ok: true }); }
    if (req.method !== 'PUT' && req.method !== 'POST') return gui(405, { loi: 'Không hỗ trợ' });
    let t = ''; for await (const d of req) { t += d; if (t.length > 20e3) throw loi(413, 'Mục quá lớn'); }
    if (!t && req.body) t = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const v = JSON.parse(t); if (!v || typeof v !== 'object') throw loi(400, 'Mục không hợp lệ');
    const gon = JSON.stringify({ name: String(v.name || '').slice(0, 40), cfg: KHOA.test(v.cfg) ? v.cfg : '', ids: [], t: String(v.t || '').slice(0, 120), md: v.md ? 1 : 0, den: String(v.den || '').slice(0, 10), at: +v.at || Date.now() });
    if (coKho()) await redis(['HSET', DS, id, gon]);
    else { const o = docDsTep(); o[id] = gon; try { fs.mkdirSync(THU_MUC, { recursive: true }); fs.writeFileSync(fDs(), JSON.stringify(o)); } catch (e) { throw loi(501, 'Máy chủ chưa có kho lưu.'); } }
    gui(200, { ok: true });
  } catch (e) { gui(e.code >= 400 && e.code < 600 ? e.code : 400, { loi: e.message }); }
}
/* Bộ sticker riêng (các bộ tự tạo và "Ảnh của bạn"), đồng bộ giữa các trình duyệt.
   GET /api/bo: { at, packs: [{id, name, imgs}], mine: [id], images: {id: "kv:<mã băm>"} }. PUT /api/bo: ghi đè. */
const BO = 'lv:bo', fBo = () => path.join(THU_MUC, 'bo.json');
async function xuLyBo(req, res) {
  const gui = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    if (req.method === 'GET') {
      const v = coKho() ? await redis(['GET', BO]) : (fs.existsSync(fBo()) ? fs.readFileSync(fBo(), 'utf8') : null);
      return v ? gui(200, JSON.parse(v)) : gui(404, { loi: 'Chưa có bộ sticker' });
    }
    if (req.method !== 'PUT' && req.method !== 'POST') return gui(405, { loi: 'Không hỗ trợ' });
    let t = ''; for await (const d of req) { t += d; if (t.length > TOI_DA) throw loi(413, 'Danh sách bộ sticker quá lớn'); }
    if (!t && req.body) t = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const o = JSON.parse(t); if (!o || !Array.isArray(o.packs) || !o.images || typeof o.images !== 'object') throw loi(400, 'Dữ liệu không hợp lệ');
    for (const v of Object.values(o.images)) if (!/^kv:[0-9a-f]{32}$/.test(v)) throw loi(400, 'Ảnh phải gửi tách trước');
    const text = JSON.stringify({ at: +o.at || Date.now(), packs: o.packs.slice(0, 50), mine: Array.isArray(o.mine) ? o.mine : [], images: o.images });
    if (coKho()) await redis(['SET', BO, text]); else { try { fs.mkdirSync(THU_MUC, { recursive: true }); fs.writeFileSync(fBo(), text); } catch (e) { throw loi(501, 'Máy chủ chưa có kho lưu.'); } }
    gui(200, { ok: true });
  } catch (e) { gui(e.code >= 400 && e.code < 600 ? e.code : 400, { loi: e.message }); }
}
module.exports = { doc, docChung, ghi, ghiAnh, moAnh, ghiMau, docMau, xuLyMau, xuLyDs, xuLyBo, xuLyMacDinh };
