// Vercel: danh sách Mẫu cấu hình của tôi, đồng bộ giữa các trình duyệt
const { xuLyDs } = require('../render/kho.js');
module.exports = (req, res) => xuLyDs(req, res);
