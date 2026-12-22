// Vercel: https://<tên dự án>.vercel.app/api/anh?id=...&ngay=...
// GET đọc mẫu theo ID trên artifact; POST gửi kèm cấu hình trong thân yêu cầu.
let m = null, loi = '';
try { m = require('../render/may-chu.js'); } catch (e) { loi = e && e.stack || String(e); }
module.exports = (req, res) => {
  if (!m) { res.statusCode = 500; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('Không nạp được bộ vẽ ảnh:\n' + loi); }
  return m.xuLy(req.url, res, req);
};
