// Vercel: lưu và đọc cấu hình mặc định theo khoá, /api/macdinh?k=<khoá>
const { xuLyMacDinh } = require('../render/kho.js');
module.exports = (req, res) => xuLyMacDinh(req, res);
