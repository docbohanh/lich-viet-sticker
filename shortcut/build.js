// Tạo và ký hai phím tắt iOS:
//   LichVietSticker: tải ảnh theo ngày từ artifact (cấu trúc theo LichVietV8)
//   LichViet:        lấy ảnh LichViet/<yyyy-mm-dd>.jpg lưu sẵn trong thư mục Shortcuts
// iPhone chỉ nhận phím tắt đã ký, và chỉ lệnh `shortcuts` trên macOS ký được.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const { artifactShortcut: build, folderShortcut, plist } = require('../js/phimtat.js'), cfg = require('./config.json');
const artifactShortcut = id => build(id, { ...cfg, server: process.env.MAY_CHU || cfg.server }); // MAY_CHU=https://... ghi đè địa chỉ máy chủ ảnh

const BUILD = { LichVietSticker: artifactShortcut, LichViet: () => folderShortcut };
const file = (name, raw) => path.join(__dirname, name + (raw ? '.unsigned' : '') + '.shortcut');
const canServe = name => name in BUILD && (fs.existsSync(file(name)) || process.platform === 'darwin');
function signed(name, link) { // trả về đường dẫn tệp đã ký; ký một lần rồi dùng lại, trừ khi đổi link
  if (!link && fs.existsSync(file(name))) return file(name);
  fs.writeFileSync(file(name, true), plist(BUILD[name](link)));
  if (process.platform !== 'darwin') throw new Error('cần macOS để ký');
  execFileSync('plutil', ['-convert', 'binary1', file(name, true)]);
  execFileSync('shortcuts', ['sign', '--mode', 'anyone', '--input', file(name, true), '--output', file(name)], { timeout: 60000 });
  return file(name);
}
module.exports = { plist, signed, canServe, artifactShortcut, folderShortcut };
if (require.main === module) { // npm run shortcut, hoặc npm run shortcut -- <ID cấu hình>
  const link = (process.argv[2] || '').match(/[0-9a-f]{32}/)?.[0];
  if (process.argv[2] && !link) { console.error('ID cấu hình gồm 32 ký tự 0-9, a-f'); process.exit(1); }
  for (const name in BUILD) {
    try { fs.rmSync(file(name), { force: true }); console.log('Đã ký: ' + signed(name, link)); }
    catch (e) { console.error(`${name}: chưa ký được (${e.message}). Tệp chưa ký: ${file(name, true)}`); process.exitCode = 1; }
  }
}
