// Trang nhập mã truy cập (trả về từ middleware khi chưa đăng nhập)
module.exports = (sau = '/', loi = '') => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Lịch Việt sticker</title><link rel="stylesheet" href="/css/fonts.css">
<style>
:root{color-scheme:light}*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:20px;background:#2b0f0c radial-gradient(circle at 50% 20%,#7c1218,#2b0f0c 70%);font:16px/1.5 "Anthropic Sans","Google Sans",system-ui,sans-serif;color:#2b1a14}
form{width:min(360px,100%);background:#fffaf0;border:1px solid #f5d98a;border-radius:22px;padding:26px 22px;display:grid;gap:14px;box-shadow:0 24px 50px -20px #000}
h1{margin:0;font:700 26px/1.2 "Playfair Display",Georgia,serif;color:#7f1d1d;text-align:center}
p{margin:0;color:#6d5a4d;text-align:center;font-size:15px}
input{width:100%;height:56px;border:1px solid #e9c14f;border-radius:14px;background:#fff;text-align:center;font:600 28px/1 "Google Sans",system-ui,sans-serif;letter-spacing:.35em;color:#2b1a14}
input:focus{outline:3px solid #f59300;outline-offset:1px}
button{height:50px;border:0;border-radius:14px;background:linear-gradient(#a3242a,#7f1d1d);color:#fff;font:700 17px "Google Sans",system-ui,sans-serif;cursor:pointer}
.loi{color:#b3171c;font-weight:600}
</style></head><body>
<form method="post" action="/api/dangnhap">
<h1>Lịch Việt sticker</h1>
<p>Nhập mã truy cập để tiếp tục.</p>
<input name="ma" type="password" inputmode="numeric" autocomplete="current-password" maxlength="32" required autofocus aria-label="Mã truy cập">
<input type="hidden" name="sau" value="${String(sau).replace(/[^\w\-./?=&%]/g, '')}">
${loi ? `<p class="loi" role="alert">${loi}</p>` : ''}
<button>Vào</button>
</form></body></html>`;
