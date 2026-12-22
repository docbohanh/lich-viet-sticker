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
/* 6 ô hiển thị; ô nhập thật nằm phủ lên trên, trong suốt, để vẫn dán và tự điền được */
.o{position:relative;display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.o i{height:58px;border:1.5px solid #e9c14f;border-radius:14px;background:#fff;display:grid;place-items:center;font:700 28px/1 "Google Sans",system-ui,sans-serif;font-style:normal;color:#7f1d1d;transition:border-color .15s,box-shadow .15s}
.o i.co::after{content:"";width:14px;height:14px;border-radius:50%;background:#7f1d1d}
.o i.dang{border-color:#f59300;box-shadow:0 0 0 3px #f5930055}
.o input{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;font-size:16px;caret-color:transparent;color:transparent;background:none}
.o.sai i{border-color:#d9262c;animation:rung .35s}
@keyframes rung{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
button{height:50px;border:0;border-radius:14px;background:linear-gradient(#a3242a,#7f1d1d);color:#fff;font:700 17px "Google Sans",system-ui,sans-serif;cursor:pointer}
.loi{color:#b3171c;font-weight:600}
</style></head><body>
<form method="post" action="/api/dangnhap">
<h1>Lịch Việt sticker</h1>
<p>Nhập mã truy cập 6 số để tiếp tục.</p>
<div class="o${loi ? ' sai' : ''}"><i></i><i></i><i></i><i></i><i></i><i></i>
<input id="ma" name="ma" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required autofocus aria-label="Mã truy cập 6 số"></div>
<input type="hidden" name="sau" value="${String(sau).replace(/[^\w\-./?=&%]/g, '')}">
${loi ? `<p class="loi" role="alert">${loi}</p>` : ''}
<button>Vào</button>
</form>
<script>
const f = document.forms[0], ma = document.getElementById('ma'), o = [...document.querySelectorAll('.o i')];
function ve() {
  const v = ma.value.replace(/\D/g, '').slice(0, 6); if (ma.value !== v) ma.value = v;
  o.forEach((x, i) => { x.classList.toggle('co', i < v.length); x.classList.toggle('dang', document.activeElement === ma && i === Math.min(v.length, 5)); });
  if (v.length === 6 && !f.dataset.gui) { f.dataset.gui = 1; f.submit(); } // đủ 6 số thì tự gửi
}
ma.addEventListener('input', () => { ma.parentNode.classList.remove('sai'); ve(); });
['focus', 'blur', 'keyup'].forEach(e => ma.addEventListener(e, ve)); ve();
</script></body></html>`;
