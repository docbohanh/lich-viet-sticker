// Vercel: bộ sticker riêng, đồng bộ giữa các trình duyệt
const { xuLyBo } = require('../render/kho.js');
module.exports = (req, res) => xuLyBo(req, res);
