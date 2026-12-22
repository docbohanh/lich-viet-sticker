// Vercel: https://<tên dự án>.vercel.app/api/anh?id=...&ngay=...
// GET đọc mẫu theo ID trên artifact; POST gửi kèm cấu hình trong thân yêu cầu.
const { xuLy } = require('../render/may-chu.js');
module.exports = (req, res) => xuLy(req.url, res, req);
