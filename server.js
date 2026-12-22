// Máy chủ tĩnh không cần cài thư viện: node server.js [cổng]
const http = require('http'), fs = require('fs'), path = require('path'), shortcut = require('./shortcut/build.js');
const lan = process.argv.includes('--lan'); // cho máy khác cùng mạng truy cập
const port = +(process.argv.slice(2).find(a => /^\d+$/.test(a)) || process.env.PORT || 5173);
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  const day = /^\/lich-am(?:\/(\d{4}-\d\d-\d\d))?\/?$/.exec(p); // /lich-am/2026-12-24 -> /#2026-12-24
  if (day) { res.writeHead(302, { Location: '/' + (day[1] ? '#' + day[1] : '') }); return res.end(); }
  if (p === '/api/anh') { // ảnh hình nền cho phím tắt, vẽ ngay khi gọi
    let m; try { m = require('./render/may-chu.js'); } catch (e) { res.writeHead(501, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Chạy npm install để vẽ ảnh trên máy chủ'); }
    return m.xuLy(req.url, res, req);
  }
  if (/^\/_blob\/[0-9a-f]{32}$/.test(p)) { // mẫu cấu hình lưu trên máy này
    const f = path.join(__dirname, 'data', 'cau-hinh', p.slice(7) + '.json');
    if (fs.existsSync(f)) { res.writeHead(200, { 'Content-Type': 'application/json' }); return fs.createReadStream(f).pipe(res); }
  }
  if (p === '/api/macdinh') return require('./render/kho.js').xuLyMacDinh(req, res); // cấu hình mặc định cho phím tắt
  if (p === '/api/cauhinh' && req.method === 'POST') { // trang chạy local lưu mẫu cấu hình để phím tắt dùng
    let body = ''; req.setEncoding('utf8'); req.on('data', d => { body += d; if (body.length > 8e6) req.destroy(); });
    return req.on('end', () => { try { const id = require('./render/may-chu.js').luu(body); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ id })); } catch (e) { res.writeHead(400); res.end(String(e.message)); } });
  }
  if (p === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const sc = /^\/(LichVietSticker|LichViet)\.shortcut$/.exec(p);
  if (sc) { // phím tắt iOS, tự ký khi chạy trên macOS
    if (!shortcut.canServe(sc[1])) { res.writeHead(501); return res.end('Cần macOS để ký phím tắt, xem README'); }
    const head = { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${sc[1]}.shortcut"` };
    if (req.method === 'HEAD') { res.writeHead(200, head); return res.end(); }
    try { const data = fs.readFileSync(shortcut.signed(sc[1])); res.writeHead(200, head); return res.end(data); }
    catch (e) { console.error(e.message); res.writeHead(500); return res.end('Không ký được phím tắt: ' + e.message); }
  }
  if (p === '/') p = '/index.html';
  const file = path.join(__dirname, path.normalize(p));
  if (!/^\/(index\.html|(js|css|fonts)\/[\w.-]+)$/.test(p) || !TYPE[path.extname(file)]) { res.writeHead(404); return res.end('Không tìm thấy'); }
  fs.readFile(file, (e, data) => { if (e) { res.writeHead(404); return res.end('Không tìm thấy'); } res.writeHead(200, { 'Content-Type': TYPE[path.extname(file)], 'Cache-Control': 'no-cache' }); res.end(data); });
}).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Lịch Việt sticker: http://localhost:${port}/lich-am/`);
  if (lan) for (const n of Object.values(require('os').networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`Trên điện thoại cùng Wi-Fi: http://${n.address}:${port}/`);
});
