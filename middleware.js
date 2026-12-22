// Vercel Routing Middleware: chặn người lạ bằng mã truy cập.
// Bỏ qua: /api/anh (phím tắt tải ảnh, đã có mã mặc định riêng), trang đăng nhập và phông chữ của trang đó.
import phien from './render/phien.js';
import trangMa from './render/trang-ma.js';
export const config = { matcher: ['/((?!api/anh|api/dangnhap|css/fonts\\.css|fonts/|favicon\\.ico).*)'] };
export default async function middleware(req) {
  if (await phien.hopLe(req.headers.get('cookie'))) return; // đã đăng nhập: cho qua
  const u = new URL(req.url), trang = req.method === 'GET' && /text\/html/.test(req.headers.get('accept') || '');
  if (!trang) return new Response('Cần mã truy cập', { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return new Response(trangMa(u.pathname + u.search + u.hash, u.searchParams.get('sai') ? 'Mã chưa đúng, thử lại.' : ''), { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
