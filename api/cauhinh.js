// Vercel: lưu mẫu cấu hình có tên, trả về ID cho phím tắt
const { xuLyMau } = require('../render/kho.js');
module.exports = (req, res) => xuLyMau(req, res);
