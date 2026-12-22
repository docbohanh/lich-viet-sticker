/* Phiên đăng nhập bằng mã truy cập: cookie "lv_phien" = <hạn (giây)>.<HMAC-SHA256 base64url>.
   Dùng Web Crypto nên chạy được cả ở Routing Middleware (Edge) lẫn hàm Node. */
const TEN = 'lv_phien', HAN = 30 * 24 * 3600; // 30 ngày
const env = n => ((typeof process !== 'undefined' && process.env && process.env[n]) || '').trim().replace(/^"|"$/g, '');
// Mã băm bcrypt của mã truy cập. Nên đặt biến môi trường MA_TRUY_CAP_BCRYPT trên Vercel thay vì để trong mã nguồn.
const HASH_MAC_DINH = '$2a$12$QeT/.HxpxBgi0sCdiq2hC.N5AY6hyc1NndsLYSFh038nd0eBxnTDa';
const hashMa = () => env('MA_TRUY_CAP_BCRYPT') || HASH_MAC_DINH;
// Khoá ký cookie: phải bí mật. Ưu tiên PHIEN_BI_MAT, không có thì dùng token Upstash (cũng là bí mật của máy chủ).
const biMat = () => env('PHIEN_BI_MAT') || env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN') || hashMa();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function ky(text) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('lich-viet|' + biMat()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)));
}
async function taoPhien() { const het = Math.floor(Date.now() / 1000) + HAN; return `${het}.${await ky(String(het))}`; }
async function hopLe(cookie) {
  const m = new RegExp('(?:^|;\\s*)' + TEN + '=([0-9]+)\\.([\\w-]+)').exec(cookie || ''); if (!m || +m[1] < Date.now() / 1000) return false;
  const dung = await ky(m[1]); if (dung.length !== m[2].length) return false;
  let d = 0; for (let i = 0; i < dung.length; i++) d |= dung.charCodeAt(i) ^ m[2].charCodeAt(i); return d === 0;
}
const datCookie = v => `${TEN}=${v}; Path=/; Max-Age=${HAN}; HttpOnly; Secure; SameSite=Lax`;
module.exports = { taoPhien, hopLe, datCookie, hashMa, TEN };
