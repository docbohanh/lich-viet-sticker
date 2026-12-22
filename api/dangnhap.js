// Nhận mã truy cập, so với mã băm bcrypt, đúng thì đặt cookie phiên 30 ngày.
// Có kho Upstash thì giới hạn 10 lần sai mỗi 15 phút theo địa chỉ IP.
// bcryptjs (BSD-3, xem render/bcrypt.LICENSE) chép sẵn vào mã nguồn, không phụ thuộc bước npm install trên Vercel
const bcrypt = require('../render/bcrypt.min.js'), phien = require('../render/phien.js');
const env = n => (process.env[n] || '').trim().replace(/^"|"$/g, '');
const kv = async cmd => { const url = env('UPSTASH_REDIS_REST_URL') || env('KV_REST_API_URL'), tk = env('UPSTASH_REDIS_REST_TOKEN') || env('KV_REST_API_TOKEN'); if (!url || !tk) return null;
  try { const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + tk }, body: JSON.stringify(cmd) }); return (await r.json()).result; } catch (e) { return null; } };
module.exports = async (req, res) => {
  try { await dangNhap(req, res); }
  catch (e) { res.statusCode = 500; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end('Lỗi đăng nhập: ' + (e && e.message || e)); }
};
async function dangNhap(req, res) {
  const ve = (to, cookie) => { res.statusCode = 303; res.setHeader('Location', to); res.setHeader('Cache-Control', 'no-store'); if (cookie) res.setHeader('Set-Cookie', cookie); res.end(); };
  if (req.method !== 'POST') return ve('/');
  let s = ''; for await (const d of req) { s += d; if (s.length > 2000) break; }
  if (!s && req.body) s = typeof req.body === 'string' ? req.body : new URLSearchParams(req.body).toString();
  const f = new URLSearchParams(s), ma = String(f.get('ma') || '').slice(0, 64), sau = /^\/(?!\/)[\w\-./?=&%]*$/.test(f.get('sau') || '') ? f.get('sau') : '/';
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x', khoa = 'lv:sai:' + ip;
  if (+(await kv(['GET', khoa]) || 0) >= 10) return ve(sau + (sau.includes('?') ? '&' : '?') + 'sai=1');
  if (ma && bcrypt.compareSync(ma, phien.hashMa())) { await kv(['DEL', khoa]); return ve(sau, phien.datCookie(await phien.taoPhien())); }
  await kv(['INCR', khoa]); await kv(['EXPIRE', khoa, 900]);
  ve(sau + (sau.includes('?') ? '&' : '?') + 'sai=1');
}
