// Vercel: https://<tên dự án>.vercel.app/api/anh?id=...&k=...&ngay=...
// GET đọc mẫu theo ID trên artifact hoặc mặc định theo mã; POST gửi kèm cấu hình trong thân yêu cầu.
let m = null, loi = '';
try { m = require('../render/may-chu.js'); } catch (e) { loi = e && e.stack || String(e); }
module.exports = (req, res) => {
  if (m) return m.xuLy(req.url, res, req);
  // Không nạp được bộ vẽ: trình duyệt thấy lỗi, phím tắt nhận thân rỗng để chuyển sang ảnh dự phòng
  const text = 'Không nạp được bộ vẽ ảnh:\n' + loi, html = /text\/html/.test(req.headers.accept || '');
  res.statusCode = 503; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Loi', encodeURIComponent(text.split('\n').slice(0, 2).join(' ')));
  res.end(html ? text : '');
};
