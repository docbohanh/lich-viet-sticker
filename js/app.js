{
  const $ = id => document.getElementById(id), L = Lunar, { two } = L;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const KEY = 'lich-viet-sticker:v1';
  const hosted = !!(window.claude && window.claude.use); // đang chạy trong artifact

  /* ---------- Dữ liệu ---------- */
  // stickers: {id, scope, kind: svg|emoji|text|img, v, x, y, size, rot, op, ol, flip, color, font}
  // scope: "d:2026-12-24" | "y:12-24" | "m:12" | "all";  bg: {scope: "auto" | mã nền | "img:<id>"}
  let S = { stickers: [], bg: {}, kieu: {}, images: {}, marks: [], packs: [] };
  const num = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
  function clean(o) {
    const r = { stickers: [], bg: {}, kieu: {}, images: {}, marks: [], packs: [] }; if (!o || typeof o !== 'object') return r;
    for (const [k, v] of Object.entries(o.images || {})) if (/^[\w-]{1,40}$/.test(k) && /^data:image\/(png|jpeg|webp);base64,/.test(v)) r.images[k] = v;
    const okScope = s => /^(d:\d{4}-\d\d-\d\d|y:\d\d-\d\d|m:\d\d?|all)$/.test(s);
    for (const s of Array.isArray(o.stickers) ? o.stickers : []) {
      if (!s || !okScope(s.scope) || typeof s.v !== 'string') continue;
      if (!(s.kind === 'svg' ? Stickers.byId[s.v] : s.kind === 'img' ? r.images[s.v] : ['emoji', 'text'].includes(s.kind))) continue;
      r.stickers.push({ id: uid(), scope: s.scope, kind: s.kind, v: s.v.slice(0, 60), x: num(s.x, -400, 1480, 540), y: num(s.y, -1300, 2300, 500), size: num(s.size, 60, 1000, 240), rot: num(s.rot, -180, 180, 0), op: num(s.op, .15, 1, 1), ol: !!s.ol, flip: !!s.flip, color: /^#[\da-f]{6}$/i.test(s.color) ? s.color : '#c4181d', font: s.font === 'serif' ? 'serif' : 'sans' });
    }
    for (const [k, v] of Object.entries(o.bg || {})) if (okScope(k) && (v === 'auto' || Scenes.SCENES[v] || (typeof v === 'string' && v.startsWith('img:') && r.images[v.slice(4)]))) r.bg[k] = v;
    for (const [k, v] of Object.entries(o.kieu || {})) if (okScope(k) && Object.hasOwn(Scenes.LAYOUTS, v)) r.kieu[k] = v;
    for (const p of Array.isArray(o.packs) ? o.packs : []) if (p && /^p[\w-]{1,40}$/.test(p.id) && !r.packs.some(q => q.id === p.id)) r.packs.push({ id: p.id, name: String(p.name || 'Bộ sticker').slice(0, 30), imgs: (Array.isArray(p.imgs) ? p.imgs : []).filter(i => typeof i === 'string' && i[0] === 's' && r.images[i]) });
    for (const m of Array.isArray(o.marks) ? o.marks : []) if (m && m.name) r.marks.push({ id: uid(), name: String(m.name).slice(0, 40), d: num(m.d, 1, 31, 1) | 0, m: num(m.m, 1, 12, 1) | 0, lunar: !!m.lunar });
    return r;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* chưa có dữ liệu hoặc bị chặn */ }
  let warned = false;
  function store() {
    if (typeof boDoi === 'function') boDoi(); // bộ sticker đổi thì hẹn đồng bộ lên máy chủ ảnh
    try { localStorage.setItem(KEY, JSON.stringify(S)); warned = false; return true; }
    catch (e) { if (!warned) say('Trình duyệt không lưu được thêm. Xoá bớt ảnh đã tải lên hoặc xuất tệp JSON.'); warned = true; return false; }
  }
  let undo = [], redo = [], last = snap();
  function snap() { return JSON.stringify([S.stickers, S.bg, S.kieu]); }
  function commit() { const n = snap(); if (n !== last) { undo.push(last); if (undo.length > 80) undo.shift(); redo = []; last = n; } store(); refreshUndo(); }
  function step(a, b) { if (!a.length) return; b.push(last); last = a.pop(); [S.stickers, S.bg, S.kieu] = JSON.parse(last); if (!cur()) sel = null; store(); refreshUndo(); paintAll(); drawCal(); }
  function refreshUndo() { $('undo').disabled = !undo.length; $('redo').disabled = !redo.length; }
  let msgT; function say(t) { $('msg').textContent = t; clearTimeout(msgT); msgT = setTimeout(() => $('msg').textContent = '', 6000); }

  /* ---------- Ngày đang xem ---------- */
  const now = () => { const d = new Date(); return { d: d.getDate(), m: d.getMonth() + 1, y: d.getFullYear() }; };
  const iso = o => `${o.y}-${two(o.m)}-${two(o.d)}`;
  function parse(s) {
    const m = /(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); if (!m) return null;
    const r = L.jdToDate(L.jdFromDate(+m[3], +m[2], +m[1])); return iso(r) === m[0] && r.y >= 1900 && r.y <= 2199 ? r : null;
  }
  let day, info, view, wall = false, sel = null, geo = { px: 1080, H: 1556, oy: 0, k: 1 };
  const W0 = { w: 1179, h: 2556, top: 'clock', on: false, lock: true, ios: '27' }; // tuỳ chọn hình nền
  const opt = () => wall ? W0 : null;
  const PHONE = /iPhone|iPod|Android.+Mobile/.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 500);
  const scopeKey = (k, o = day) => k === 'd' ? 'd:' + iso(o) : k === 'y' ? `y:${two(o.m)}-${two(o.d)}` : k === 'm' ? 'm:' + o.m : 'all';
  const scopesOf = o => ['d', 'y', 'm', 'all'].map(k => scopeKey(k, o));
  const shown = (o = day) => { const k = scopesOf(o); return S.stickers.filter(s => k.includes(s.scope)); };
  const cur = () => S.stickers.find(s => s.id === sel);

  function go(o, push = true) {
    if (!o || o.y < 1900 || o.y > 2199) return;
    day = o; info = L.dayInfo(o.d, o.m, o.y); view = { m: o.m, y: o.y }; sel = null;
    const t = `Lịch Việt ngày ${two(o.d)}/${two(o.m)}/${o.y}`; $('title').textContent = t; $('goto').value = iso(o);
    $('mD1').textContent = `${info.thu}, ${two(o.d)}/${two(o.m)}/${o.y}`; $('mD2').textContent = `Âm ${info.lunar.d}/${info.lunar.m}${info.lunar.leap ? ' nhuận' : ''} · ${info.ngay}${info.hoangDao ? ' · Hoàng đạo' : ''}`;
    if (push && location.hash.slice(1) !== iso(o)) location.hash = iso(o);
    paintAll(); drawCal(); weather();
  }
  const shift = n => go(L.jdToDate(info.jd + n));

  /* ---------- Vẽ ảnh ---------- */
  let base = document.createElement('canvas'); let job = 0, frame = 0, ready = [];
  function bgOf(o = day) { return scopesOf(o).map(k => S.bg[k]).find(Boolean) || 'auto'; }
  const kieuOf = (o = day) => scopesOf(o).map(k => S.kieu[k]).find(Boolean) || 'bloc';
  async function drawBase(canvas, w, i = info) {
    const b = bgOf(i); let img = null;
    if (b.startsWith('img:')) img = await Stickers.loadImg(S.images[b.slice(4)]).catch(() => null);
    return Scenes.render(canvas, i, b === 'auto' || (!img && b.startsWith('img:')) ? Scenes.autoScene(i) : b, w, img, kieuOf(i), { marks: S.marks });
  }
  async function rasters(o = day) { return (await Promise.all(shown(o).map(async s => [s, await Stickers.raster(s, S.images).catch(() => null)]))).filter(r => r[1]); }
  async function paintAll() {
    const id = ++job, fresh = document.createElement('canvas'), g = await drawBase(fresh, opt()); if (id !== job) return; // đã có lượt vẽ mới hơn
    base = fresh; geo = g; const cv = $('cv'); cv.width = fresh.width; cv.height = fresh.height; $('lock').classList.toggle('den', !!g.sang); drawLock();
    $('shot').alt = (`Tờ lịch ${info.thu} ngày ${info.d}/${info.m}/${info.y}, âm lịch ngày ${info.lunar.d} tháng ${info.lunar.m} năm ${info.nam}, ngày ${info.ngay}, ${info.hoangDao ? 'hoàng đạo' : 'hắc đạo'} ${info.than}, trực ${info.truc}`);
    await paintStickers(); drawKieu(); drawBgs();
  }
  let sj = 0;
  async function paintStickers() { const id = ++sj, r = await rasters(); if (id !== sj) return; ready = r; compose(); drawHits(); drawEdit(); }
  function compose() {
    const c = $('cv').getContext('2d'); c.drawImage(base, 0, 0); ready.forEach(([s, cv]) => Stickers.paint(c, s, cv, geo)); refreshShot();
  }
  /* Ảnh thật phủ lên canvas, để chạm giữ (hoặc bấm chuột phải) là lưu được. Dùng data: vì Chrome trên iOS
     không lưu được ảnh blob:. Khi đang sửa thì ẩn ảnh, thấy canvas bên dưới; dừng tay mới tạo lại. */
  const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  let shotT = 0, shotId = 0;
  // Cách tạo ảnh dùng chung: bản xem trước, tệp ZIP và ảnh phím tắt tải về đều qua đây nên giống hệt nhau
  const photo = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('toBlob')), 'image/jpeg', .95));
  function refreshShot() {
    const img = $('shot'), id = ++shotId; img.hidden = true; clearTimeout(shotT);
    shotT = setTimeout(async () => {
      const b = await photo($('cv')).catch(() => null); if (!b || id !== shotId) return; const u = await toData(b).catch(() => ''); if (!u || id !== shotId) return;
      img.src = u; await img.decode().catch(() => {}); if (id === shotId) img.hidden = false;
    }, 220);
  }
  function live(s) { // đang kéo: vẽ lại tối đa một lần mỗi khung hình
    if (frame) return; frame = requestAnimationFrame(() => { frame = 0; compose(); place(s); syncSliders(s); });
  }

  /* ---------- Chọn, kéo, xoay, phóng ---------- */
  const names = { emoji: 'Emoji', text: 'Chữ', img: 'Ảnh của bạn' };
  const nameOf = s => s.kind === 'svg' ? Stickers.byId[s.v].ten : names[s.kind];
  function place(s) {
    const h = document.querySelector(`[data-id="${s.id}"]`), r = ready.find(x => x[0].id === s.id); if (!h || !r) return;
    const { k, oy, H } = geo, wd = s.size * k, ht = wd * r[1].height / r[1].width, cx = 540 + (s.x - 540) * k, cy = oy + s.y * k;
    h.style.cssText = `left:${(cx - wd / 2) / 10.8}%;top:${(cy - ht / 2) / H * 100}%;width:${wd / 10.8}%;height:${ht / H * 100}%;transform:rotate(${s.rot}deg)`;
  }
  function drawHits() {
    const box = $('hits'), had = document.activeElement && document.activeElement.dataset.id; box.textContent = '';
    ready.forEach(([s]) => {
      const h = el('div', 'hit' + (s.id === sel ? ' on' : '')); h.dataset.id = s.id; h.tabIndex = 0; h.setAttribute('role', 'button'); h.setAttribute('aria-label', 'Sticker ' + nameOf(s));
      h.setAttribute('aria-pressed', s.id === sel); box.append(h);
      if (s.id === sel) { const r = el('div', 'hd r', '⤡'), x = el('button', 'hd x', '×'); x.setAttribute('aria-label', 'Xoá sticker'); r.title = 'Kéo để phóng và xoay'; h.append(r, x); x.onclick = e => { e.stopPropagation(); remove(); }; }
      place(s); if (had === s.id) h.focus({ preventScroll: true });
    });
  }
  function select(id) { if (sel === id) return; sel = id; document.querySelectorAll('.hit').forEach(h => h.classList.remove('on')); drawHits(); drawEdit(); }
  const ptr = new Map(); let g = null;
  const norm = a => ((a + 540) % 360 + 360) % 360 - 180;
  const pos = e => { const r = $('cv').getBoundingClientRect(), z = 1080 / r.width; return { x: 540 + ((e.clientX - r.left) * z - 540) / geo.k, y: ((e.clientY - r.top) * z - geo.oy) / geo.k }; };
  const keepIn = s => { s.x = num(s.x, 540 - 540 / geo.k, 540 + 540 / geo.k); s.y = num(s.y, -geo.oy / geo.k, (geo.H - geo.oy) / geo.k); };
  const pair = () => { const [a, b] = [...ptr.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  function begin(mode) { const s = cur(); if (!s) return; const p = [...ptr.values()][0]; g = { mode, s, o: { ...s }, p: { ...p }, pair: ptr.size > 1 ? pair() : null }; }
  $('stage').addEventListener('pointerdown', e => {
    if (e.target.closest('.x')) return;
    const h = e.target.closest('.hit');
    if (!h && !(ptr.size && g)) { if (sel) select(null); return; }
    e.preventDefault(); ptr.set(e.pointerId, pos(e)); $('stage').setPointerCapture(e.pointerId);
    if (ptr.size === 1) { const spin = e.target.closest('.r'); select(h.dataset.id); const n = document.querySelector(`[data-id="${h.dataset.id}"]`); if (n) n.focus({ preventScroll: true }); begin(spin ? 'spin' : 'move'); }
    else if (ptr.size === 2) begin('pinch');
  });
  $('stage').addEventListener('pointermove', e => {
    if (!g || !ptr.has(e.pointerId)) return; const p = pos(e), { s, o } = g; ptr.set(e.pointerId, p);
    if (g.mode === 'move') { s.x = o.x + p.x - g.p.x; s.y = o.y + p.y - g.p.y; }
    else if (g.mode === 'spin') {
      const a = Math.atan2(p.y - o.y, p.x - o.x) - Math.atan2(g.p.y - o.y, g.p.x - o.x), k = Math.hypot(p.x - o.x, p.y - o.y) / (Math.hypot(g.p.x - o.x, g.p.y - o.y) || 1);
      s.size = num(o.size * k, 60, 1000); let r = norm(o.rot + a * 180 / Math.PI); if (Math.abs(r) < 4) r = 0; s.rot = r;
    } else if (g.pair && ptr.size > 1) { const n = pair(); s.size = num(o.size * n.d / g.pair.d, 60, 1000); s.rot = norm(o.rot + n.a - g.pair.a); s.x = o.x + n.x - g.pair.x; s.y = o.y + n.y - g.pair.y; }
    keepIn(s); live(s);
  });
  function end(e) { if (!ptr.delete(e.pointerId) || !g) return; if (ptr.size) begin('move'); else { g = null; commit(); drawCal(); } }
  $('stage').addEventListener('pointerup', end); $('stage').addEventListener('pointercancel', end);

  /* ---------- Thêm, sửa, xoá ---------- */
  let n = 0;
  function add(kind, v, extra = {}) {
    const k = n++ % 5;
    const s = { id: uid(), scope: scopeKey($('scope').value), kind, v, x: 790 - k * 45, y: 480 + k * 55, size: kind === 'text' ? 560 : 250, rot: kind === 'text' ? -6 : 8, op: 1, ol: true, flip: false, color: '#c4181d', font: 'sans', ...extra };
    if (kind === 'text') { s.x = 540; s.y = 130 + k * 50; }
    S.stickers.push(s); sel = s.id; commit(); paintStickers(); drawCal(); $('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function remove() { S.stickers = S.stickers.filter(s => s.id !== sel); sel = null; commit(); paintStickers(); drawCal(); }
  function change(fn, done = true) { const s = cur(); if (!s) return; fn(s); if (done) commit(); paintStickers(); }
  function syncSliders(s) { $('eSize').value = s.size; $('eRot').value = s.rot; $('eOp').value = s.op * 100; }
  function drawEdit() {
    const s = cur(); $('edit').hidden = !s; document.dispatchEvent(new CustomEvent('lv:chon', { detail: !!s })); ['hint', 'fText', 'fScope'].forEach(i => $(i).hidden = !!s); if (!s) return;
    $('eName').textContent = nameOf(s); $('eText').hidden = s.kind !== 'text'; if (document.activeElement !== $('eVal')) $('eVal').value = s.v;
    $('eCol').value = s.color; $('eFont').value = s.font; $('eOl').checked = s.ol; $('eFlip').checked = s.flip; $('eScope').value = s.scope.split(':')[0]; syncSliders(s);
  }
  [['eSize', (s, v) => s.size = +v], ['eRot', (s, v) => s.rot = +v], ['eOp', (s, v) => s.op = v / 100]].forEach(([id, f]) => { $(id).oninput = e => { const s = cur(); if (s) { f(s, e.target.value); live(s); } }; $(id).onchange = commit; });
  $('eVal').oninput = e => change(s => s.v = e.target.value || ' ', false); $('eVal').onchange = commit;
  $('eCol').oninput = e => change(s => s.color = e.target.value, false); $('eCol').onchange = commit;
  $('eFont').onchange = e => change(s => s.font = e.target.value);
  $('eOl').onchange = e => change(s => s.ol = e.target.checked); $('eFlip').onchange = e => change(s => s.flip = e.target.checked);
  $('allDays').onclick = () => { // hình nền đổi hằng ngày: sticker chỉ ở ngày đang xem sẽ không có ở ngày khác
    const k = scopeKey('d'), n = S.stickers.filter(s => s.scope === k); if (!n.length) return say('Ngày đang xem không có sticker nào chỉ riêng ngày này.');
    n.forEach(s => s.scope = 'all'); commit(); paintAll(); drawCal(); if (cur()) drawEdit(); say(`Đã chuyển ${n.length} sticker sang Mọi ngày.`);
  };
  $('eScope').onchange = e => { change(s => s.scope = scopeKey(e.target.value)); drawCal(); };
  const order = up => change(s => { const v = shown(), j = v.indexOf(s) + (up ? 1 : -1); if (!v[j]) return; const a = S.stickers.indexOf(s), b = S.stickers.indexOf(v[j]); S.stickers.splice(a, 1); S.stickers.splice(b, 0, s); });
  $('eUp').onclick = () => order(true); $('eDown').onclick = () => order(false); $('eDel').onclick = remove; $('eDone').onclick = () => select(null);
  $('eDup').onclick = () => { const s = cur(); if (s) add(s.kind, s.v, { ...s, id: uid(), x: Math.min(1040, s.x + 70), y: s.y + 70 }); };
  $('undo').onclick = () => step(undo, redo); $('redo').onclick = () => step(redo, undo);
  $('fText').onsubmit = e => { e.preventDefault(); const t = $('newText').value.trim(); if (t) { add('text', t, { size: Math.min(860, 130 + t.length * 38) }); $('newText').value = ''; } };

  addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return; const s = cur(), k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? step(redo, undo) : step(undo, redo); }
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'y') { e.preventDefault(); return step(redo, undo); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.classList.contains('hit') && (k === 'Enter' || k === ' ')) { e.preventDefault(); return select(e.target.dataset.id); }
    if (!s) { if (k === 'ArrowLeft') shift(-1); if (k === 'ArrowRight') shift(1); return; }
    const d = e.shiftKey ? 40 : 8, act = { ArrowLeft: () => s.x -= d, ArrowRight: () => s.x += d, ArrowUp: () => s.y -= d, ArrowDown: () => s.y += d, '+': () => s.size = num(s.size + 20, 60, 1000), '=': () => s.size = num(s.size + 20, 60, 1000), '-': () => s.size = num(s.size - 20, 60, 1000), '[': () => s.rot = norm(s.rot - 5), ']': () => s.rot = norm(s.rot + 5) }[k];
    if (act) { e.preventDefault(); act(); keepIn(s); live(s); commit(); }
    else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); remove(); } else if (k === 'Escape') select(null);
  });

  /* ---------- Kho sticker và ảnh tải lên ---------- */
  // Ảnh tải lên được thu nhỏ, nén trước khi lưu (js/nen-anh.js): sticker 720 px, ảnh nền 2400 px
  const readImage = (file, kieu) => NenAnh.nen(file, kieu);
  async function upload(input, max, pre, then) { // max: kiểu nén 'sticker' | 'nen'
    const f = input.files[0]; input.value = ''; if (!f) return;
    try { const id = pre + uid(); S.images[id] = await readImage(f, max); then(id); } catch (e) { say('Không đọc được ảnh này. Hãy thử tệp PNG, JPG hoặc WebP.'); }
  }
  // Thêm nhiều ảnh vào một bộ sticker; dừng khi trình duyệt hết chỗ lưu
  async function uploadMany(input, pack) {
    const fs = [...input.files].slice(0, 40), skip = input.files.length - fs.length; input.value = ''; if (!fs.length) return;
    let ok = 0, bad = 0, full = false;
    for (const [n, f] of fs.entries()) {
      say(`Đang thêm ảnh ${n + 1}/${fs.length}…`);
      let id; try { id = 's' + uid(); S.images[id] = await readImage(f, 'sticker'); } catch (e) { bad++; continue; }
      pack.imgs.push(id); if (!store()) { delete S.images[id]; pack.imgs.pop(); store(); full = true; break; } ok++;
    }
    drawGrid(); say(`Đã thêm ${ok} ảnh vào “${pack.name}”.` + (bad ? ` ${bad} tệp không đọc được.` : '') + (full ? ' Trình duyệt hết chỗ lưu, hãy xoá bớt ảnh cũ.' : '') + (skip > 0 ? ` Mỗi lần thêm tối đa 40 ảnh.` : ''));
    if (ok === 1 && fs.length === 1) add('img', pack.imgs[pack.imgs.length - 1]);
  }
  function dropImage(id) { delete S.images[id]; S.packs.forEach(p => p.imgs = p.imgs.filter(i => i !== id)); S.stickers = S.stickers.filter(s => s.v !== id); for (const k in S.bg) if (S.bg[k] === 'img:' + id) delete S.bg[k]; undo = []; redo = []; last = snap(); if (!cur()) sel = null; store(); refreshUndo(); drawGrid(); paintAll(); drawCal(); }
  /* Bộ sticker riêng. Bộ "Ảnh của bạn" có sẵn, chứa mọi ảnh chưa thuộc bộ nào */
  const TABS = [...new Set(Stickers.LIB.map(s => s.nhom)), 'Emoji']; let tab = null, packSure = '';
  function mine() { const inPack = new Set(S.packs.flatMap(p => p.imgs)); return { id: 'mine', name: 'Ảnh của bạn', imgs: Object.keys(S.images).filter(k => k[0] === 's' && !inPack.has(k)), mine: true }; }
  const packOf = t => t === 'pack:mine' ? mine() : S.packs.find(p => 'pack:' + p.id === t);
  function drawGrid() {
    if (tab && tab.startsWith('pack:') && !packOf(tab)) tab = 'pack:mine';
    const bar = $('tabs'), box = $('grid'), tools = $('packTools'); bar.textContent = ''; box.textContent = ''; tools.textContent = '';
    const tb = (t, label, cls = '') => { const b = el('button', cls, label); b.setAttribute('aria-pressed', t === tab); b.onclick = () => { tab = t; packSure = ''; drawGrid(); }; bar.append(b); };
    TABS.forEach(t => tb(t, t)); tb('pack:mine', 'Ảnh của bạn'); S.packs.forEach(p => tb('pack:' + p.id, p.name)); tb('new', '+ Bộ mới', 'add');
    const pic = (src, name, fn) => { const b = el('button'), i = el('img'); i.src = src; i.alt = name; b.title = name; b.append(i); b.onclick = fn; return b; };
    if (tab === 'Emoji') return Stickers.EMOJI.forEach(m => { const b = el('button', '', m); b.setAttribute('aria-label', 'Dán ' + m); b.onclick = () => add('emoji', m, { ol: false }); box.append(b); });
    if (tab === 'new' || tab === 'rename') { // đặt tên bộ mới hoặc đổi tên
      const p = tab === 'rename' && packOf(packSure), f = el('form', 'packForm'), i = el('input'), ok = el('button', 'btn main sm', p ? 'Đổi tên' : 'Tạo bộ'), no = el('button', 'btn sm', 'Huỷ');
      i.maxLength = 30; i.placeholder = 'Tên bộ, ví dụ: Ảnh con mèo'; i.setAttribute('aria-label', 'Tên bộ sticker'); i.value = p ? p.name : ''; no.type = 'button';
      no.onclick = () => { tab = p ? 'pack:' + p.id : 'pack:mine'; drawGrid(); };
      f.onsubmit = e => { e.preventDefault(); const n = i.value.trim(); if (!n) return i.focus(); if (p) p.name = n; else { const q = { id: 'p' + uid(), name: n, imgs: [] }; S.packs.push(q); tab = 'pack:' + q.id; } if (p) tab = 'pack:' + p.id; store(); drawGrid(); };
      f.append(i, ok, no); tools.append(f); setTimeout(() => i.focus()); return;
    }
    const p = tab && tab.startsWith('pack:') && packOf(tab);
    if (!p) return Stickers.LIB.filter(s => s.nhom === tab).forEach(s => box.append(pic(s.src, s.ten, () => add('svg', s.id))));
    const l = el('label', 'file', 'Thêm ảnh'), inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.setAttribute('aria-label', 'Thêm ảnh vào ' + p.name);
    // với "Ảnh của bạn", p.imgs chỉ là bản tạm: ảnh không nằm trong bộ nào tự thuộc bộ này
    inp.onchange = () => uploadMany(inp, p); l.append(inp); box.append(l);
    p.imgs.forEach(k => { const w = el('div', 'up'), x = el('button', 'del'); x.setAttribute('aria-label', 'Xoá ảnh khỏi bộ'); x.title = 'Xoá ảnh'; x.onclick = () => dropImage(k); w.append(pic(S.images[k], p.name, () => add('img', k)), x); box.append(w); });
    tools.append(el('small', 'note', p.imgs.length ? `${p.imgs.length} ảnh. Chạm ảnh để dán, chọn được nhiều ảnh một lần.` : 'Chưa có ảnh. Bấm Thêm ảnh, chọn được nhiều ảnh một lần.'));
    if (!p.mine) {
      const r = el('div', 'row'), rn = el('button', 'link', 'Đổi tên'), del = el('button', 'link bad', packSure === 'del:' + p.id ? 'Bấm lần nữa để xoá bộ' : 'Xoá bộ');
      rn.onclick = () => { packSure = 'pack:' + p.id; tab = 'rename'; drawGrid(); };
      del.onclick = () => { if (packSure !== 'del:' + p.id) { packSure = 'del:' + p.id; say(`Xoá bộ “${p.name}” sẽ xoá ${p.imgs.length} ảnh và các sticker đã dán từ bộ này.`); return drawGrid(); } const ids = [...p.imgs]; S.packs = S.packs.filter(q => q !== p); tab = 'pack:mine'; packSure = ''; ids.forEach(i => delete S.images[i]); if (ids.length) { S.stickers = S.stickers.filter(s => !ids.includes(s.v)); undo = []; redo = []; last = snap(); if (!cur()) sel = null; refreshUndo(); paintAll(); drawCal(); } store(); drawGrid(); say(`Đã xoá bộ “${p.name}”.`); };
      r.append(rn, del); tools.append(r);
    }
  }

  /* ---------- Nền ---------- */
  // Đặt mẫu cho mọi ngày (bỏ mẫu riêng của ngày đang xem, giữ các ngày khác) hoặc chỉ cho ngày này
  function put1(o, v) { if ($('bgAll').checked) { scopesOf(day).forEach(k => delete o[k]); o.all = v; } else o[scopeKey('d')] = v; }
  function setBg(v) { put1(S.bg, v); commit(); paintAll(); }
  const thumbs = {};
  function drawBgs() {
    const box = $('bgs'), b = bgOf(); box.textContent = '';
    const one = (v, name, pic) => { const x = el('button'); x.append(pic, el('span', '', name)); x.setAttribute('aria-pressed', b === v); x.onclick = () => setBg(v); box.append(x); };
    one('auto', 'Tự động', el('span', 'auto'));
    for (const id in Scenes.SCENES) { if (!thumbs[id]) Scenes.thumb(thumbs[id] = el('canvas'), id); one(id, Scenes.SCENES[id].ten, thumbs[id]); }
    Object.entries(S.images).filter(([k]) => k[0] === 'b').forEach(([k, v]) => { const i = el('img'); i.src = v; i.alt = ''; one('img:' + k, 'Ảnh của bạn', i); });
  }
  function setKieu(v) { put1(S.kieu, v); commit(); paintAll(); }
  const shots = {}; // ảnh xem trước nhỏ của từng kiểu, vẽ một lần
  function shot(kieu, bg, w) { const big = document.createElement('canvas'), o = el('canvas'); Scenes.render(big, info, bg, null, null, kieu, { marks: S.marks }); o.width = w; o.height = w * 1556 / 1080; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, o.width, o.height); return o; }
  function drawKieu() {
    const box = $('kieus'), k = kieuOf(); box.textContent = '';
    for (const id in Scenes.LAYOUTS) { if (!shots[id]) shots[id] = shot(id, id === 'tranh' ? 'halong' : 'giay', 200); const b = el('button'); b.append(shots[id], el('span', '', Scenes.LAYOUTS[id].ten)); b.title = Scenes.LAYOUTS[id].mota; b.setAttribute('aria-pressed', id === k); b.onclick = () => setKieu(id); box.append(b); }
  }
  let galRun = 0;
  async function openGallery() {
    const box = $('galList'), id = ++galRun; box.textContent = ''; $('gal').showModal(); const todo = [];
    Scenes.PRESETS.forEach(([nhom, list]) => { box.append(el('h3', '', nhom)); const g = el('div', 'galG'); list.forEach(([k, b]) => { const x = el('button'), hold = el('span', 'hold'); x.append(hold, el('b', '', `${Scenes.LAYOUTS[k].ten}`), el('small', '', Scenes.SCENES[b].ten)); x.setAttribute('aria-pressed', kieuOf() === k && bgOf() === b); x.onclick = () => { put1(S.kieu, k); put1(S.bg, b); commit(); paintAll(); $('gal').close(); $('stage').scrollIntoView({ block: 'center', behavior: 'smooth' }); }; g.append(x); todo.push([hold, k, b]); }); box.append(g); });
    for (const [h, k, b] of todo) { await new Promise(r => setTimeout(r)); if (id !== galRun) return; h.replaceWith(shot(k, b, 300)); } // vẽ dần để không khựng máy
  }
  $('galOpen').onclick = openGallery; $('galClose').onclick = () => $('gal').close(); $('gal').onclose = () => galRun++;
  $('galAll').onchange = e => { $('bgAll').checked = e.target.checked; }; $('bgAll').onchange = e => { $('galAll').checked = e.target.checked; };
  $('bgFile').onchange = e => upload(e.target, 'nen', 'b', id => { for (const k in S.images) if (k[0] === 'b' && k !== id && !Object.values(S.bg).includes('img:' + k) && !undo.some(u => u.includes(k))) delete S.images[k]; setBg('img:' + id); });

  /* ---------- Lịch tháng, ngày tốt, ngày đặc biệt ---------- */
  const isMark = (i, m) => m.lunar ? m.d === i.lunar.d && m.m === i.lunar.m && !i.lunar.leap : m.d === i.d && m.m === i.m;
  function drawCal() {
    const { m, y } = view, t = now(), box = $('cal'); $('mTitle').textContent = `Tháng ${m}/${y}`; box.textContent = '';
    $('months').textContent = ''; for (let k = 1; k <= 12; k++) { const b = el('button', '', 'T' + k); b.setAttribute('aria-pressed', k === m); b.onclick = () => { view.m = k; drawCal(); }; $('months').append(b); }
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(d => box.append(el('b', '', d)));
    const len = new Date(y, m, 0).getDate(), good = $('good'); good.textContent = '';
    for (let d = 1; d <= len; d++) {
      const i = L.dayInfo(d, m, y), b = el('button', '', d), l = i.lunar, id = iso(i), mk = S.marks.filter(x => isMark(i, x)), st = S.stickers.some(s => s.scope === 'd:' + id || s.scope === scopeKey('y', i));
      if (d === 1) b.style.gridColumnStart = i.dow + 1;
      b.append(el('small', '', l.d === 1 ? `1/${l.m}` : l.d)); if (l.d === 1 || l.d === 15) b.classList.add('hot'); if (id === iso(t)) b.classList.add('now'); if (id === iso(day)) { b.classList.add('sel'); b.setAttribute('aria-current', 'date'); }
      const dots = el('span', 'dots'); [[i.hoangDao, '#f59300'], [mk.length, '#7a16c9'], [st, '#e0346e']].forEach(([on, c]) => { if (on) { const x = el('i'); x.style.background = c; dots.append(x); } }); b.append(dots);
      b.setAttribute('aria-label', `${d}/${m}, âm ${l.d}/${l.m}${i.hoangDao ? ', hoàng đạo' : ''}${mk.map(x => ', ' + x.name).join('')}${st ? ', có sticker' : ''}`); if (mk.length) b.title = mk.map(x => x.name).join(', ');
      b.onclick = () => go({ d, m, y }); box.append(b);
      if (i.tot) { const li = el('li'), g = el('button'); g.append(el('b', '', `${i.thu}, ${two(d)}/${two(m)}`), el('span', '', `Âm ${l.d}/${l.m}, ${i.than}, trực ${i.truc}`)); g.onclick = () => { go({ d, m, y }); $('stage').scrollIntoView({ block: 'center', behavior: 'smooth' }); }; li.append(g); good.append(li); }
    }
    if (!good.children.length) good.append(el('li', 'note', 'Tháng này không có ngày nào đạt đủ các tiêu chí trên.'));
  }
  function moveMonth(k) { const t = view.y * 12 + view.m - 1 + k, y = Math.floor(t / 12); if (y < 1900 || y > 2199) return; view = { y, m: t % 12 + 1 }; drawCal(); }
  $('mPrev').onclick = () => moveMonth(-1); $('mNext').onclick = () => moveMonth(1);

  function nextDate(m) { // lần tới gần nhất, tính từ hôm nay
    const t = now(), j0 = L.jdFromDate(t.d, t.m, t.y);
    for (let y = t.y - 1; y < t.y + 9; y++) { const s = m.lunar ? L.lunarToSolar(m.d, m.m, y, false) : parse(`${y}-${two(m.m)}-${two(m.d)}`); if (s && L.jdFromDate(s.d, s.m, s.y) >= j0) return s; }
  }
  function drawMarks() {
    const box = $('marks'); box.textContent = '';
    S.marks.forEach(m => { const li = el('li'), s = nextDate(m), a = el('button', 'link', 'Xem'), x = el('button', 'link', 'Xoá'), r = el('div'); a.onclick = () => go(s); x.onclick = () => { S.marks = S.marks.filter(q => q !== m); store(); drawMarks(); drawCal(); paintAll(); };
      r.style.flex = 'none'; r.append(a, x); const tx = el('span', '', `${m.name}, ${m.d}/${m.m} ${m.lunar ? 'âm' : 'dương'}`); if (s) { tx.append(el('br'), el('small', '', `Lần tới: ${two(s.d)}/${two(s.m)}/${s.y}`)); } else a.hidden = true; a.setAttribute('aria-label', 'Xem ' + m.name); x.setAttribute('aria-label', 'Xoá ' + m.name); li.append(tx, r); box.append(li); });
  }
  $('fMark').onsubmit = e => {
    e.preventDefault(); const m = { id: uid(), name: $('mkName').value.trim(), d: +$('mkD').value, m: +$('mkM').value, lunar: $('mkL').value === '1' };
    if (!m.name) return; if (!nextDate(m)) return say('Ngày này không tồn tại, hãy kiểm tra lại.');
    S.marks.push(m); store(); e.target.reset(); drawMarks(); drawCal(); paintAll();
  };

  /* ---------- Đổi ngày ---------- */
  let toSolar = true;
  function mode(v) { toSolar = v; $('cA').setAttribute('aria-pressed', v); $('cD').setAttribute('aria-pressed', !v); $('leapBox').hidden = !v; $('cvOut').textContent = ''; }
  $('cA').onclick = () => mode(true); $('cD').onclick = () => mode(false);
  $('fConv').onsubmit = e => {
    e.preventDefault(); const d = +$('cvD').value, m = +$('cvM').value, y = +$('cvY').value, out = $('cvOut'); out.textContent = '';
    const r = toSolar ? L.lunarToSolar(d, m, y, $('cvLeap').checked) : parse(`${y}-${two(m)}-${two(d)}`);
    if (!r) { out.textContent = toSolar ? `Không có ngày ${d}/${m}${$('cvLeap').checked ? ' nhuận' : ''} âm lịch trong năm ${y}.` : 'Ngày dương này không tồn tại.'; return; }
    const i = L.dayInfo(r.d, r.m, r.y); out.append(el('b', '', toSolar ? `${i.thu}, ${two(r.d)}/${two(r.m)}/${r.y} dương lịch` : `Ngày ${i.lunar.d} tháng ${i.thangTen} năm ${i.nam}`), ' ');
    const b = el('button', 'link', 'Xem tờ lịch'); b.onclick = () => { go(r); scrollTo({ top: 0, behavior: 'smooth' }); }; out.append(b);
  };

  /* ---------- Tải ảnh, sao lưu ---------- */
  async function saveFile(name, blob) { // trả về true nếu đã giao tệp
    if (hosted) {
      const d = await window.claude.use('downloads'); if (!d) { say('Bản xem này không cho tải tệp. Hãy chạy bản local để tải.'); return false; }
      try { await d.save({ filename: name, data: blob }); say('Đã gửi tệp ' + name); return true; } catch (e) { say(e.code === 'declined' ? 'Đã huỷ tải.' : 'Chưa tải được tệp, hãy thử lại sau giây lát.'); return false; }
    }
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Đã tải ' + name); return true;
  }
  window.LichApp = { saveFile };
  async function makeImage() {
    const c = document.createElement('canvas'), name = `lich-viet-${iso(day)}${wall ? `-${W0.w}x${W0.h}` : ''}.png`, g2 = await drawBase(c, opt()), x = c.getContext('2d');
    (await rasters()).forEach(([s, r]) => Stickers.paint(x, s, r, g2));
    return { name, blob: await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('toBlob')), 'image/png')) };
  }
  $('save').onclick = async () => { try { const f = await makeImage(); await saveFile(f.name, f.blob); } catch (e) { say('Không tạo được ảnh.'); } };

  /* Đặt làm hình nền: trang web không được phép tự đổi hình nền, nên lưu ảnh rồi chỉ các bước còn lại */
  const ANDROID = /Android/.test(navigator.userAgent);
  let made = null;
  $('tip').textContent = PHONE ? 'Chạm giữ vào ảnh để lưu vào Photos.' : 'Bấm chuột phải vào ảnh để lưu.';
  function showGuide(kind) { // saved: đã lưu ảnh; hold: chạm giữ ảnh để lưu; computer: đang ở máy tính
    const last = ANDROID ? ['Mở app Ảnh, chọn ảnh vừa lưu.', 'Mở menu ⋮ rồi chọn “Dùng làm” hoặc “Đặt làm hình nền”.', 'Chọn Màn hình khoá.']
      : ['Mở app Ảnh, chọn ảnh vừa lưu.', 'Chạm nút Chia sẻ, chọn “Dùng làm hình nền”.', 'Giữ nguyên cỡ ảnh, không phóng to, rồi chạm “Thêm”.'];
    const first = { saved: [], hold: ['Chạm và giữ ảnh ở trên, chọn “Lưu vào Ảnh” hoặc “Tải hình ảnh xuống”.'], computer: ['Gửi ảnh vừa tải sang điện thoại (AirDrop, Zalo dạng tệp...) và lưu vào app Ảnh.'] }[kind];
    if (kind === 'saved' && !ANDROID) last[0] = 'Mở app Ảnh, chọn ảnh vừa lưu. Nếu ảnh nằm trong app Tệp, mở ra, chạm Chia sẻ rồi “Lưu hình ảnh”.';
    $('gNote').textContent = kind === 'hold' ? 'Trình duyệt không tự đổi hình nền được. Lưu ảnh dưới đây rồi làm tiếp:' : 'Ảnh đã đúng cỡ máy bạn chọn. Trình duyệt không tự đổi hình nền được, bạn làm nốt các bước sau:';
    $('gSteps').textContent = ''; [...first, ...last].forEach(t => $('gSteps').append(el('li', '', t)));
    toData(made.blob).then(u => { $('gImg').src = u; }); $('guide').classList.toggle('hold', kind === 'hold'); if (!$('guide').open) $('guide').showModal();
  }
  async function deliver() {
    if (!PHONE) { if (await saveFile(made.name, made.blob)) showGuide('computer'); return; }
    if (hosted) return showGuide(await saveFile(made.name, made.blob) ? 'saved' : 'hold');
    const file = new File([made.blob], made.name, { type: 'image/png' });
    if (!navigator.canShare || !navigator.canShare({ files: [file] })) return showGuide('hold'); // http trong mạng LAN không có bảng chia sẻ
    try { await navigator.share({ files: [file] }); showGuide('saved'); } catch (e) { if (e.name !== 'AbortError') showGuide('hold'); }
  }
  $('setWall').onclick = async () => {
    const b = $('setWall'); b.disabled = true; b.textContent = 'Đang tạo ảnh…';
    try { made = await makeImage(); await deliver(); } catch (e) { say('Không tạo được ảnh, hãy thử lại.'); }
    b.disabled = false; b.textContent = 'Đặt làm hình nền';
  };
  $('gSave').onclick = () => deliver(); $('gClose').onclick = () => $('guide').close();
  $('guide').onclick = e => { if (e.target === $('guide')) $('guide').close(); };
  /* Đóng gói phím tắt kèm tệp ký trên Mac */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function zip(files) { // ZIP không nén (JPEG đã nén sẵn); files: [{name, data: Uint8Array}]
    const parts = [], dir = [], t = new Date(), dt = ((t.getFullYear() - 1980) << 25 | (t.getMonth() + 1) << 21 | t.getDate() << 16 | t.getHours() << 11 | t.getMinutes() << 5) >>> 0; let at = 0, dl = 0;
    for (const { name, data, mode = 0o644 } of files) {
      let c = ~0; for (let i = 0; i < data.length; i++) c = CRC[(c ^ data[i]) & 255] ^ (c >>> 8); c = ~c >>> 0;
      const nm = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(10, dt, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      d.setUint32(0, 0x02014b50, true); d.setUint16(4, 0x0314, true); d.setUint32(38, (0o100000 | mode) * 65536 >>> 0, true); d.setUint16(6, 20, true); d.setUint32(12, dt, true); d.setUint32(16, c, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, nm.length, true); d.setUint32(42, at, true);
      parts.push(h, nm, data); dir.push(d, nm); at += 30 + nm.length + data.length; dl += 46 + nm.length;
    }
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dl, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e], { type: 'application/zip' });
  }

  /* ---------- Mẫu cấu hình theo tên ----------
     Lưu một mẫu: tải tệp cấu hình lên kho của artifact (chạy local thì lưu vào máy chủ), ID của mẫu là ID tệp đó.
     Máy chủ ảnh đọc cấu hình theo ID và vẽ ảnh ngày được hỏi. Mẫu cũ là danh mục ảnh kèm "_cauHinh" vẫn dùng được. */
  let store2 = null, cloud = null; const HEX = /^[0-9a-f]{32}$/, wait = ms => new Promise(r => setTimeout(r, ms)), full = id => new URL('/_blob/' + id, location.href).href;
  const cNote = t => $('cMsg').textContent = t, aNote = t => $('aMsg').textContent = t;
  // Máy chủ ảnh: trang chạy local thì chính là máy này
  const srvKey = KEY + ':srv', okSrv = u => /^https?:\/\/[^\s/?#]+(:\d+)?$/.test(u) ? u : '';
  let srv = ''; try { srv = okSrv(localStorage.getItem(srvKey) || '') || (!hosted && /^https?:/.test(location.protocol) ? location.origin : ''); } catch (e) { /* chưa có */ }
  const imgUrl = (id, d = iso(now())) => srv ? `${srv}/api/anh?id=${HEX.test(id) ? id : ''}&ngay=${d}` : '';
  const okItem = l => l && typeof l === 'object' && (HEX.test(l.id) || l.data) ? { id: HEX.test(l.id) ? l.id : 'm' + uid(), name: String(l.name || 'Chưa đặt tên').slice(0, 40), ids: (Array.isArray(l.ids) ? l.ids : []).filter(i => HEX.test(i)), cfg: HEX.test(l.cfg) ? l.cfg : '', data: l.data || null, t: String(l.t || '').slice(0, 120), md: l.md ? 1 : 0, den: String(l.den || '').slice(0, 10), at: +l.at || 0, s: l.s ? 1 : 0 } : null;
  let list = []; try { list = (JSON.parse(localStorage.getItem(KEY + ':links')) || []).map(okItem).filter(Boolean); } catch (e) { /* chưa có */ }
  const keepList = () => { list.sort((a, b) => b.at - a.at); try { localStorage.setItem(KEY + ':links', JSON.stringify(list)); return true; } catch (e) { cNote('Trình duyệt hết chỗ lưu. Xoá bớt mẫu cũ rồi thử lại.'); return false; } };
  if (hosted) {
    window.claude.use('assets').then(a => { store2 = a; drawCfg(); }).catch(() => {});
    // Danh sách mẫu lưu riêng theo tài khoản, để Mac và iPhone cùng thấy
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(async ([db, user]) => {
      const me = db && user && await user.id(); if (!me) return; const col = db.collection('data/users/' + me);
      col.onSnapshot(q => {
        const got = q.docs.map(d => okItem({ ...d.data(), id: d.id, s: 1 })).filter(Boolean), has = new Set(got.map(l => l.id));
        const mine = list.filter(l => !has.has(l.id) && (q.metadata.fromCache || !l.s)); // mẫu chưa đồng bộ thì giữ lại; đã đồng bộ mà không còn thì máy khác đã xoá
        list = [...got, ...mine]; keepList(); drawCfg(); if (!q.metadata.fromCache && !cloud) { cloud = col; mine.forEach(push); }
      }, () => { cloud = null; });
    }).catch(() => {});
  }
  else if (/^https?:/.test(location.protocol)) {
    // Trang chạy trên máy chủ ảnh (Vercel, server.js): danh sách mẫu lưu trên máy chủ, mọi trình duyệt đã nhập mã cùng thấy
    const api = (m, id, body) => fetch('/api/mau' + (id ? '?id=' + id : ''), { method: m, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    api('GET').then(arr => {
      if (!Array.isArray(arr)) return;
      const got = arr.map(d => okItem({ ...d, s: 1 })).filter(Boolean), has = new Set(got.map(l => l.id));
      const mine = list.filter(l => !has.has(l.id) && !l.s); // mẫu chưa từng đồng bộ thì giữ và gửi lên; đã đồng bộ mà không còn thì nơi khác đã xoá
      list = [...got, ...mine]; keepList(); drawCfg();
      cloud = { doc: id => ({ set: d => api('PUT', id, JSON.stringify(d)), delete: () => api('DELETE', id) }) }; mine.forEach(push);
    }).catch(() => { /* máy chủ cũ hoặc chưa có kho: chỉ lưu trong trình duyệt */ });
  }
  // Mở trang trên máy chủ ảnh: nếu ở trình duyệt khác vừa "Đặt mặc định" (mới hơn lần đồng bộ trước) thì dùng đúng cấu hình đó
  if (!hosted && /^https?:/.test(location.protocol)) fetch('/api/macdinh?chung=1').then(r => r.ok ? r.json() : null).then(c => {
    if (!c || !Array.isArray(c.stickers)) return; let da = 0; try { da = +localStorage.getItem(KEY + ':mdAt') || 0; } catch (e) { /* bỏ qua */ }
    const at = +c.at || 1; if (at <= da) return;
    applyCfg(c, true); try { localStorage.setItem(KEY + ':mdAt', at); } catch (e) { /* bỏ qua */ }
    say('Đã mở cấu hình mặc định mới nhất. Bấm Hoàn tác để quay lại.');
  }).catch(() => {});
  async function push(l) { // chép một mẫu lên danh sách của tài khoản
    if (!cloud || !HEX.test(l.id)) return; const { id, s, data, ...d } = l;
    try { await cloud.doc(id).set(d); const x = list.find(q => q.id === id); if (x) { x.s = 1; keepList(); } } catch (e) { /* vẫn còn trong trình duyệt này */ }
  }
  async function put(blob) { // thử lại có giới hạn khi kho bận
    if (!store2) { const r = await fetch('/api/cauhinh', { method: 'POST', body: blob }); if (!r.ok) throw Object.assign(new Error('local'), { code: 'local' }); return (await r.json()).id; }
    for (let t = 0; ; t++) try { return (await store2.upload(blob)).id; } catch (e) { if (t > 3 || !['rate_limited', 'store_unavailable'].includes(e.code)) throw e; await wait(3000 * (t + 1)); }
  }
  const json = o => new Blob([JSON.stringify(o)], { type: 'application/json' });
  const drop = async ids => { for (const i of ids) if (i) await store2.delete(i).catch(() => {}); };
  function pack1(name) { // mọi tuỳ chọn hiện tại: cỡ máy, khoảng trống, kiểu lịch, nền, sticker (kèm ảnh đang dùng), ngày đặc biệt
    const used = new Set([...S.stickers.filter(s => s.kind === 'img').map(s => s.v), ...Object.values(S.bg).filter(v => v.startsWith('img:')).map(v => v.slice(4))]);
    return { v: 1, name, stickers: S.stickers, bg: S.bg, kieu: S.kieu, marks: S.marks.map(({ id, ...m }) => m), images: Object.fromEntries(Object.entries(S.images).filter(([k]) => used.has(k))), wall: { w: W0.w, h: W0.h, top: W0.top } };
  }
  function applyCfg(o, thay = false) { // thay: dùng đúng ngày đặc biệt của cấu hình (đồng bộ mặc định), không gộp
    const r = clean(o); S.images = { ...S.images, ...r.images }; S.stickers = r.stickers; S.bg = r.bg; S.kieu = r.kieu; sel = null;
    if (thay) S.marks = r.marks; else { const k = m => [m.name, m.d, m.m, m.lunar].join('|'), have = new Set(S.marks.map(k)); r.marks.forEach(m => { if (!have.has(k(m))) S.marks.push(m); }); } drawMarks();
    if (o.wall) { setDev(o.wall.w + 'x' + o.wall.h); if (Object.hasOwn(Scenes.TOP, o.wall.top)) $('gap').value = W0.top = o.wall.top; }
    commit(); drawGrid(); drawCal(); format(true, true);
  }
  let noStore = false; const canSave = () => store2 || (!hosted && !noStore && location.protocol !== 'file:');
  const stopCfg = () => { $('cSave').disabled = false; $('cSave').textContent = canSave() ? 'Lưu mẫu và lấy ID' : 'Lưu mẫu'; };
  // Lưu mẫu: chỉ tải lên tệp cấu hình; trả về mẫu vừa lưu (hoặc null)
  async function saveCfg(name, md, say = cNote) {
    const conf = pack1(name);
    if (!canSave()) { const l = okItem({ data: conf, name, at: Date.now() }); if (md) setDefault(l, false); list.unshift(l); if (keepList()) say(`Đã lưu mẫu “${name}” trong trình duyệt này.`); else { list.shift(); return null; } drawCfg(); return l; }
    $('cSave').disabled = true; $('cSave').textContent = 'Đang lưu…';
    try {
      const k = await put(json(store2 ? conf : await tachAnh(conf, say))), l = okItem({ id: k, name, cfg: k, t: `${W0.w}×${W0.h}, ảnh vẽ theo ngày trên máy chủ ảnh`, at: Date.now() });
      list = list.filter(x => x.id !== k); list.unshift(l); if (md) setDefault(l, false); keepList(); stopCfg(); drawCfg(); push(l);
      say(l.md ? `Đã lưu “${name}” làm mẫu mặc định của phím tắt.` : `Đã lưu “${name}”. Sao chép ID rồi dán vào phím tắt để dùng mẫu này.`); return l;
    } catch (e) {
      if (e.code === 'local') { noStore = true; stopCfg(); return saveCfg(name, md, say); } // máy chủ không lưu mẫu (như Vercel): giữ trong trình duyệt
      stopCfg(); say(e.code === 'quota_or_state' ? 'Kho của artifact đã đầy. Xoá bớt mẫu cũ rồi thử lại.' : e.code === 'rate_limited' ? 'Đang lưu quá nhanh. Chờ vài phút rồi thử lại.' : 'Không lưu được mẫu. Hãy thử lại.'); return null;
    }
  }
  $('cForm').onsubmit = e => {
    e.preventDefault(); if ($('cSave').disabled) return; const name = $('cName').value.trim(); if (!name) return cNote('Hãy đặt tên cho mẫu.');
    saveCfg(name, $('cDef').checked);
  };
  function setDefault(l, save = true) { list.forEach(x => { if (x.md && x !== l) { x.md = 0; push(x); } }); l.md = 1; if (save) { keepList(); push(l); drawCfg(); } }
  // Phím tắt dùng mẫu này khi ô ID để trống; đóng gói cùng tệp ký trên Mac
  async function getShortcut(l, say = cNote) {
    if (!srv) { $('cfg').close(); openAuto(); return aNote('Nhập địa chỉ máy chủ ảnh trước khi tải phím tắt.'); }
    let data = '';
    if (!HEX.test(l.id)) { // mẫu chỉ có trong trình duyệt: lưu lên máy chủ ảnh để có ID (ID mẫu được ưu tiên hơn mặc định chung)
      try {
        if (store2 || !canSave()) throw new Error('khong');
        say('Đang lưu mẫu lên máy chủ ảnh…'); const k = await put(json(await tachAnh(l.data, say)));
        Object.assign(l, { id: k, cfg: k, t: `${W0.w}×${W0.h}, ảnh vẽ theo ngày trên máy chủ ảnh` }); delete l.data; keepList(); drawCfg(); push(l);
      } catch (e) { // không lưu được: gửi cấu hình kèm phím tắt (khi đã đặt mặc định chung thì ảnh sẽ theo mặc định)
        try { data = JSON.stringify(l.data || await read(l.cfg)); } catch (x) { return say('Không đọc được cấu hình của mẫu này.'); }
      }
    }
    setDefault(l); const ok = await zipShortcut(data ? { server: srv, cauHinh: data } : { server: srv, defaultId: l.id });
    say(ok ? `Đã tải phím tắt dùng “${l.name}”. Trên Mac: giải nén, chạy KyTrenMac.command, rồi mở tệp đã ký để cài.` : $('msg').textContent);
  }
  function zipShortcut(o) { // phím tắt chưa ký kèm tệp ký trên Mac
    const xml = PhimTat.plist(PhimTat.artifactShortcut('', o)), enc = t => new TextEncoder().encode(t), dir = 'LichVietSticker/';
    return saveFile('LichVietSticker.zip', zip([{ name: dir + 'LichVietSticker.shortcut', data: enc(xml) }, { name: dir + 'KyTrenMac.command', data: enc(PhimTat.KY), mode: 0o755 }]));
  }
  /* "Đặt mặc định": gửi mọi tuỳ chọn hiện tại lên máy chủ ảnh, lưu theo khoá của máy này.
     Phím tắt tải với khoá đó luôn nhận ảnh vẽ theo mặc định mới nhất, không phải cài lại. */
  const khoaKey = KEY + ':khoa', okKhoa = k => /^[0-9a-f]{32}$/.test(k) ? k : '';
  let khoa = ''; try { khoa = okKhoa(localStorage.getItem(khoaKey) || ''); } catch (e) { /* chưa có */ }
  if (!khoa) { khoa = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(khoaKey, khoa); } catch (e) { /* chỉ dùng trong lần mở này */ } }
  const daCai = () => { try { return localStorage.getItem(khoaKey + ':pt') === khoa; } catch (e) { return false; } };
  const bam = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
  async function nhoAnh(src, toiDa = 600e3) { // thu nhỏ ảnh quá lớn (giữ nền trong suốt) để gửi được lên kho
    if (src.length <= toiDa) return src;
    const im = await Stickers.loadImg(src); let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, out = src;
    for (let z = Math.min(1, 900 / Math.max(w, h)); out.length > toiDa && z > .1; z *= .75) {
      const c = el('canvas'); c.width = Math.max(1, Math.round(w * z)); c.height = Math.max(1, Math.round(h * z)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const webp = c.toDataURL('image/webp', .9); out = webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/png');
    }
    return out;
  }
  async function guiMayChu(goc, q, body) {
    const r = await fetch(`${goc}/api/macdinh?${q}`, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }); const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.loi || `Máy chủ ảnh báo lỗi ${r.status}.`), { srv: 1, code: r.status === 404 ? 'local' : undefined });
  }
  // Ảnh riêng gửi tách từng ảnh (mỗi lần dưới 1 MB), cấu hình chỉ giữ mã ảnh "kv:<mã băm>"
  async function tachAnh(conf, note = () => {}, goc = '') {
    const imgs = Object.entries(conf.images || {}), out = { ...conf, images: {} };
    for (const [n, [id, src]] of imgs.entries()) {
      if (/^kv:[0-9a-f]{32}$/.test(src)) { out.images[id] = src; continue; }
      note(`Đang gửi ảnh riêng ${n + 1}/${imgs.length}…`); const v = await nhoAnh(src), h = await bam(v);
      await guiMayChu(goc, `anh=${h}`, v); out.images[id] = 'kv:' + h;
    }
    return out;
  }
  /* Đồng bộ bộ sticker riêng (các bộ tự tạo, "Ảnh của bạn") qua máy chủ ảnh: ai đổi sau cùng thì thắng.
     Ảnh gửi tách theo mã băm, chỉ gửi ảnh chưa có trên máy chủ. Lần đầu ở một trình duyệt thì gộp hai bên. */
  let boSan = false, boSig = '', boHen = 0;
  const boMay = !hosted && /^https?:/.test(location.protocol);
  const boGet = k => { try { return JSON.parse(localStorage.getItem(KEY + ':' + k)); } catch (e) { return null; } }, boSet = (k, v) => { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  let boAt = +boGet('boAt') || 0, boHash = boGet('boHash') || {};
  const sIds = () => Object.keys(S.images).filter(k => k[0] === 's');
  const boKy = () => JSON.stringify([S.packs.map(p => [p.id, p.name, p.imgs]), sIds().sort()]);
  function boDoi() {
    if (!boSan || !boMay) return; const k = boKy(); if (k === boSig) return;
    boSig = k; boAt = Date.now(); boSet('boAt', boAt); clearTimeout(boHen); boHen = setTimeout(boLen, 1500);
  }
  async function boLen() {
    try {
      const images = {};
      for (const id of sIds()) {
        if (!boHash[id]) { const v = await nhoAnh(S.images[id]), h = await bam(v); await guiMayChu('', `anh=${h}`, v); boHash[id] = h; boSet('boHash', boHash); }
        images[id] = 'kv:' + boHash[id];
      }
      const r = await fetch('/api/bo', { method: 'PUT', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ at: boAt, packs: S.packs, mine: mine().imgs, images }) });
      if (!r.ok) throw new Error(r.status);
    } catch (e) { /* lần đổi sau sẽ thử lại */ }
  }
  async function boXuong() {
    if (!boMay) return; let sv = null;
    try { const r = await fetch('/api/bo'); if (r.status === 404) sv = {}; else if (r.ok) sv = await r.json(); } catch (e) { /* máy chủ cũ */ }
    if (!sv) { boSan = true; return; }
    const gop = !boAt; // trình duyệt chưa từng đồng bộ: gộp, không xoá gì
    if (sv.at && (gop || sv.at > boAt)) {
      const can = Object.entries(sv.images || {}), dung = new Set(S.stickers.filter(s => s.kind === 'img').map(s => s.v));
      for (const [id, v] of can) {
        const h = String(v).slice(3); if (S.images[id] && boHash[id] === h) continue;
        try { const r = await fetch('/api/macdinh?anh=' + h); if (r.ok) { S.images[id] = await r.text(); boHash[id] = h; } } catch (e) { /* bỏ qua ảnh này */ }
      }
      if (gop) {
        for (const p of sv.packs || []) { const q = S.packs.find(x => x.id === p.id); if (q) q.imgs = [...new Set([...q.imgs, ...p.imgs])].filter(i => S.images[i]); else S.packs.push({ ...p, imgs: p.imgs.filter(i => S.images[i]) }); }
      } else {
        const giu = new Set(can.map(([id]) => id)); for (const id of sIds()) if (!giu.has(id) && !dung.has(id)) delete S.images[id];
        S.packs = (sv.packs || []).map(p => ({ ...p, imgs: p.imgs.filter(i => S.images[i]) }));
      }
      boSet('boHash', boHash); boAt = gop ? Date.now() : sv.at; boSet('boAt', boAt);
      boSig = boKy(); store(); drawGrid(); if (gop) boLen();
    } else if (boAt > (sv.at || 0) && sIds().length) boLen();
    boSig = boKy(); boSan = true;
  }
  setTimeout(boXuong, 400);
  async function datMacDinh(note = say) {
    if (!srv) { openAuto(); aNote('Nhập địa chỉ máy chủ ảnh để đặt mặc định.'); return false; }
    try {
      const conf = await tachAnh({ ...pack1('Mặc định'), at: Date.now() }, note, srv);
      await guiMayChu(srv, `k=${khoa}`, JSON.stringify(conf)); try { localStorage.setItem(KEY + ':mdAt', conf.at); } catch (e) { /* bỏ qua */ }
    } catch (e) {
      note(e.srv ? e.message : hosted ? 'Artifact không gửi được tới máy chủ ảnh. Mở trang ngay trên máy chủ ảnh (link Vercel) rồi bấm Đặt mặc định.' : 'Không kết nối được máy chủ ảnh.'); return false;
    }
    note('Đã đặt mặc định và đồng bộ. Từ lần chạy tới, phím tắt không gán ID mẫu tải ảnh theo các tuỳ chọn này; trình duyệt khác mở trang cũng dùng các tuỳ chọn này.'); return true;
  }
  $('setDef').onclick = async () => { const b = $('setDef'); if (b.disabled) return; b.disabled = true; say('Đang đặt mặc định…'); await datMacDinh(); b.disabled = false; };
  // Đọc mẫu theo ID: trong artifact là tệp trong kho của artifact; trên máy chủ ảnh là mẫu lưu trên máy chủ (ảnh riêng đã ghép lại)
  const read = async id => {
    if (!hosted) { const r = await fetch('/api/cauhinh?id=' + id).catch(() => null); if (r && r.ok) return r.json(); }
    const r = await fetch('/_blob/' + id); if (!r.ok) throw new Error('404'); return r.json();
  };
  async function useItem(l) {
    try { applyCfg(l.data || await read(l.cfg)); $('cName').value = l.name; $('cfg').close(); if ($('auto').open) $('auto').close(); say(`Đang dùng mẫu “${l.name}”. Bấm Hoàn tác để quay lại.`); $('stage').scrollIntoView({ block: 'center' }); }
    catch (e) { cNote('Không mở được mẫu này. Có thể mẫu đã bị xoá.'); }
  }
  $('cOpen').onsubmit = async e => {
    e.preventDefault(); const id = ($('cId').value.match(/[0-9a-f]{32}/) || [])[0]; if (!id) return cNote('ID gồm 32 ký tự, hãy sao chép lại cho đủ.');
    const has = list.find(l => l.id === id); if (has && (has.cfg || has.data)) return useItem(has);
    try {
      const m = await read(id), old = HEX.test(m._cauHinh), c = old ? await read(m._cauHinh) : m; // mẫu cũ: danh mục ảnh kèm _cauHinh
      if (!c || !Array.isArray(c.stickers)) return cNote('ID này không phải mẫu cấu hình.');
      const l = okItem({ id, name: c.name, cfg: old ? m._cauHinh : id, t: c.wall ? `${+c.wall.w}×${+c.wall.h}, ảnh vẽ theo ngày trên máy chủ ảnh` : '', at: Date.now() });
      list.unshift(l); keepList(); drawCfg(); push(l); $('cId').value = ''; useItem(l);
    } catch (x) { cNote('Không tìm thấy mẫu có ID này.'); }
  };
  function drawCfg() {
    if (typeof veSua === 'function') try { veSua(); } catch (e) { /* chưa sẵn sàng */ }
    const box = $('cList'); box.textContent = ''; if (!$('cSave').disabled) stopCfg(); $('cDefBox').hidden = !canSave(); $('cNo').hidden = list.length > 0;
    list.forEach(l => {
      const li = el('li'), row = el('div', 'row'), hex = HEX.test(l.id), btn = (c, x, f) => { const b = el('button', 'btn sm ' + c, x); b.onclick = f; row.append(b); return b; };
      li.classList.toggle('md', !!l.md); if (l.md) li.append(el('span', 'tag', 'Mặc định của phím tắt')); li.append(el('b', '', l.name)); if (l.t) li.append(el('small', '', l.t));
      const im = hex && imgUrl(l.id); if (im) { const f = el('figure'), g = el('img'); g.src = im; g.alt = 'Ảnh hôm nay của mẫu ' + l.name; g.loading = 'lazy'; g.onerror = () => f.remove(); f.append(g, el('figcaption', '', 'Ảnh phím tắt sẽ tải hôm nay. Chạm giữ để lưu.')); li.append(f); }
      if (hex) { const i = el('input', 'idbox'); i.readOnly = true; i.value = l.id; i.setAttribute('aria-label', 'ID của mẫu ' + l.name); i.onfocus = () => i.select(); li.append(i); btn('main', 'Sao chép ID', async () => { try { await navigator.clipboard.writeText(l.id); cNote(`Đã sao chép ID của “${l.name}”.`); } catch (e) { i.focus(); i.select(); cNote('Chạm giữ ô ID để sao chép.'); } }); }
      btn(l.md ? 'main' : '', 'Tải phím tắt', () => getShortcut(l));
      if (l.cfg || l.data) btn('', 'Dùng mẫu này', () => useItem(l));
      btn('', 'Sửa', () => batDauSua(l));
      let sure = false; const x = btn('bad', 'Xoá', async () => { if (!sure) { sure = true; x.textContent = 'Xoá thật?'; return cNote(hex ? 'Phím tắt đang dùng ID này sẽ không lấy được ảnh nữa.' : 'Bấm lần nữa để xoá mẫu.'); } x.disabled = true; if (store2 && hex) await drop([l.id, l.cfg, ...l.ids]); if (cloud && hex) await cloud.doc(l.id).delete().catch(() => {}); list = list.filter(q => q.id !== l.id); keepList(); drawCfg(); cNote(`Đã xoá “${l.name}”.`); });
      li.append(row); box.append(li);
    });
  }
  /* Sửa mẫu: nút Sửa mở mẫu lên màn hình chính (đủ mọi chức năng), "Cập nhật mẫu" ghi lại vào đúng mẫu đó.
     Trên máy chủ ảnh mẫu giữ nguyên ID nên phím tắt đang gán ID này tự nhận ảnh mới; trong artifact mẫu nhận ID mới. */
  const suaKey = KEY + ':sua'; let dangSua = ''; try { dangSua = localStorage.getItem(suaKey) || ''; } catch (e) { /* bỏ qua */ }
  function veSua() {
    const l = list.find(x => x.id === dangSua); if (dangSua && !l && list.length) dangSua = '';
    $('updCfg').hidden = $('mnUpd').hidden = $('dangSua').hidden = !l; if (l) { $('dsTen').textContent = l.name; $('updCfg').textContent = 'Cập nhật mẫu'; $('updCfg').title = `Ghi các tuỳ chọn đang dùng vào mẫu “${l.name}”`; }
    try { dangSua ? localStorage.setItem(suaKey, dangSua) : localStorage.removeItem(suaKey); } catch (e) { /* bỏ qua */ }
  }
  async function batDauSua(l) { await useItem(l); dangSua = l.id; veSua(); say(`Đang sửa mẫu “${l.name}”. Chỉnh xong bấm Cập nhật mẫu.`); }
  async function capNhatMau(l, n = l.name, note = say) {
    const conf = pack1(n);
    if (store2) { // artifact: tải lên tệp mới, mẫu nhận ID mới
      const k = await put(json(conf)), cu = l.id; Object.assign(l, { id: k, cfg: k, t: `${W0.w}×${W0.h}, ảnh vẽ theo ngày trên máy chủ ảnh` });
      if (cloud && HEX.test(cu)) await cloud.doc(cu).delete().catch(() => {}); if (dangSua === cu) dangSua = k; note(`Đã cập nhật “${n}”. Mẫu có ID mới, phím tắt dùng ID cũ cần dán ID mới.`);
    } else if (HEX.test(l.id) && canSave()) { // máy chủ ảnh: ghi đè đúng ID cũ
      const r = await fetch('/api/cauhinh?id=' + l.id, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(await tachAnh(conf, note)) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).loi || r.status); l.t = `${W0.w}×${W0.h}, ảnh vẽ theo ngày trên máy chủ ảnh`;
      note(`Đã cập nhật “${n}”. Phím tắt đang dùng ID này sẽ tải ảnh mới từ lần chạy tới.`);
    } else { l.data = conf; note(`Đã cập nhật “${n}” trong trình duyệt này.`); }
    l.name = n; l.at = Date.now(); keepList(); push(l); drawCfg(); veSua();
  }
  $('updCfg').onclick = async () => {
    const l = list.find(x => x.id === dangSua), b = $('updCfg'); if (!l || b.disabled) return veSua();
    b.disabled = true; b.textContent = 'Đang cập nhật…';
    try { await capNhatMau(l); } catch (e) { say('Không cập nhật được mẫu: ' + e.message); } finally { b.disabled = false; veSua(); }
  };
  $('thoiSua').onclick = () => { dangSua = ''; veSua(); say('Đã thôi sửa mẫu. Các thay đổi vẫn còn trên màn hình.'); };
  // Hộp đặt tên: "Lưu mẫu" (mẫu mới) và "Đổi tên" (mẫu đang sửa)
  let tenCheDo = 'luu';
  function moTen(cheDo) {
    tenCheDo = cheDo; const d = new Date(), l = list.find(x => x.id === dangSua);
    $('tenT').textContent = cheDo === 'doi' ? 'Đổi tên mẫu' : 'Lưu mẫu mới'; $('tenOk').textContent = cheDo === 'doi' ? 'Đổi tên' : 'Lưu mẫu';
    $('tenMau').value = cheDo === 'doi' && l ? l.name : `Mẫu của tôi ${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`;
    $('tenMdBox').hidden = cheDo === 'doi' || !canSave(); $('tenMd').checked = false; $('tenMsg').textContent = ''; $('tenOk').disabled = false;
    $('tenDlg').showModal(); $('tenMau').select();
  }
  $('myCfg').onclick = () => moTen('luu');
  $('doiTen').onclick = () => moTen('doi');
  $('tenClose').onclick = $('tenHuy').onclick = () => $('tenDlg').close();
  $('tenForm').onsubmit = async e => {
    e.preventDefault(); const n = $('tenMau').value.trim(), note = t => $('tenMsg').textContent = t; if (!n) return $('tenMau').focus();
    $('tenOk').disabled = true;
    if (tenCheDo === 'doi') { const l = list.find(x => x.id === dangSua); if (l) { l.name = n; l.at = Date.now(); keepList(); push(l); drawCfg(); veSua(); say(`Đã đổi tên thành “${n}”.`); } return $('tenDlg').close(); }
    note('Đang lưu…'); const l = await saveCfg(n, $('tenMd').checked, note);
    if (l) { dangSua = l.id; veSua(); $('tenDlg').close(); say(`Đã lưu mẫu “${n}”${HEX.test(l.id) ? '' : ' trong trình duyệt này'}. Chỉnh tiếp rồi bấm Cập nhật mẫu để ghi vào mẫu này.`); } else $('tenOk').disabled = false;
  };
  const openCfg = () => { cNote(''); drawCfg(); $('cfg').showModal(); };
  $('cfgOpen').onclick = openCfg; $('cClose').onclick = () => $('cfg').close(); $('cfg').onclick = e => { if (e.target === $('cfg')) $('cfg').close(); };
  // Nút "Tải phím tắt": lưu cấu hình hiện tại làm mặc định rồi tải phím tắt kèm tệp ký trên Mac
  function openAuto() { $('aSrv').value = srv; $('aKey').value = khoa; aNote(''); $('aGo').disabled = false; $('auto').showModal(); }
  $('autoOpen').onclick = openAuto;
  $('aSrv').onchange = () => { const v = $('aSrv').value.trim().replace(/\/+$/, ''); srv = okSrv(v); try { localStorage.setItem(srvKey, srv); } catch (e) { /* bỏ qua */ } aNote(v && !srv ? 'Địa chỉ cần dạng https://ten-may-chu, không có đường dẫn phía sau.' : ''); drawCfg(); };
  $('aGo').onclick = async () => {
    $('aSrv').onchange(); if (!srv) return aNote('Nhập địa chỉ máy chủ ảnh, ví dụ https://lich-viet.vercel.app');     $('aGo').disabled = true; aNote('Đang lưu cấu hình…'); const d = new Date();
    $('aKey').onchange();
    if (await datMacDinh(aNote)) { // máy chủ có kho mặc định: phím tắt dùng khoá, sau này chỉ cần bấm Đặt mặc định
      if (await zipShortcut({ server: srv, khoa })) { try { localStorage.setItem(khoaKey + ':pt', khoa); } catch (e) { /* bỏ qua */ } aNote('Đã đặt mặc định và tải phím tắt. Sau này đổi sticker, nền… chỉ cần bấm Đặt mặc định, không phải cài lại phím tắt.'); }
      return void ($('aGo').disabled = false);
    }
    const l = await saveCfg(`Mẫu của tôi ${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`, true, aNote);
    if (l) await getShortcut(l, aNote); $('aGo').disabled = false;
  };
  $('aKey').onchange = () => { const v = okKhoa($('aKey').value.trim().toLowerCase()); if (!v) { $('aKey').value = khoa; return; } if (v !== khoa) { khoa = v; try { localStorage.setItem(khoaKey, khoa); } catch (e) { /* bỏ qua */ } aNote('Đã đổi mã mặc định. Bấm Đặt mặc định để lưu tuỳ chọn hiện tại vào mã này.'); } };
  $('aClose').onclick = () => $('auto').close();
  $('auto').onclick = e => { if (e.target === $('auto')) $('auto').close(); };
  $('cfgOut').onclick = () => saveFile('lich-viet-cau-hinh.json', new Blob([JSON.stringify({ v: 1, ...S })], { type: 'application/json' }));
  $('cfgIn').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const o = JSON.parse(await f.text()); if (!Array.isArray(o.stickers)) throw 0; S = clean(o); undo = []; redo = []; last = snap(); sel = null; if (store()) say(`Đã nhập ${S.stickers.length} sticker và ${S.marks.length} ngày đặc biệt.`); refreshUndo(); drawGrid(); drawMarks(); paintAll(); drawCal(); }
    catch (x) { say('Tệp này không phải cấu hình của Lịch Việt sticker.'); }
  };

  /* ---------- Thời tiết (Open-Meteo, chỉ khi chạy local) ---------- */
  const CITY = { 'Hà Nội': [21.03, 105.85], 'Ninh Bình': [20.25, 105.97], 'Hải Phòng': [20.86, 106.68], 'Vinh': [18.68, 105.68], 'Huế': [16.46, 107.59], 'Đà Nẵng': [16.05, 108.2], 'Quy Nhơn': [13.78, 109.22], 'Nha Trang': [12.24, 109.19], 'Đà Lạt': [11.94, 108.44], 'TP. Hồ Chí Minh': [10.82, 106.63], 'Cần Thơ': [10.03, 105.78] };
  const wx = c => c === 0 ? 'Trời quang' : c < 3 ? 'Ít mây' : c === 3 ? 'Nhiều mây' : c < 50 ? 'Sương mù' : c < 60 ? 'Mưa phùn' : c < 70 ? 'Mưa' : c < 80 ? 'Tuyết' : c < 83 ? 'Mưa rào' : c < 95 ? 'Tuyết rơi' : 'Dông';
  Object.keys(CITY).forEach(c => $('city').append(new Option(c))); try { const c = localStorage.getItem(KEY + ':city'); if (CITY[c]) $('city').value = c; } catch (e) { /* bỏ qua */ }
  $('city').onchange = () => { try { localStorage.setItem(KEY + ':city', $('city').value); } catch (e) { /* bỏ qua */ } weather(); };
  const wc = {};
  async function weather() {
    if (hosted) return; const id = iso(day), city = $('city').value, [a, b] = CITY[city];
    try {
      const w = await (wc[city] = wc[city] || fetch(`https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=16`).then(r => { if (!r.ok) throw 0; return r.json(); }));
      if (id !== iso(day) || city !== $('city').value) return; const k = w.daily.time.indexOf(id), D = w.daily; $('weather').hidden = k < 0; if (k < 0) return;
      $('wT').textContent = Math.round(D.temperature_2m_max[k]) + '°'; $('wS').textContent = wx(D.weather_code[k]); $('wR').textContent = `${Math.round(D.temperature_2m_min[k])}° đến ${Math.round(D.temperature_2m_max[k])}°, khả năng mưa ${D.precipitation_probability_max[k] ?? 0}%`;
    } catch (e) { delete wc[city]; $('weather').hidden = true; }
  }

  /* ---------- Khởi động ---------- */
  if (PHONE) { // cỡ màn hình lạ (Android, chế độ thu phóng) thì thêm mục riêng
    const a = [screen.width, screen.height].map(v => Math.round(v * devicePixelRatio)).sort((x, y) => x - y);
    if (a[0] >= 640 && a[1] / a[0] > 1.6 && a[1] / a[0] < 2.6 && !Scenes.DEVICES.some(d => d[1] === a[0] && d[2] === a[1])) Scenes.DEVICES.unshift(['Máy này', ...a]);
  }
  Scenes.DEVICES.forEach(([n, w, h]) => $('dev').append(new Option(`${n} (${w}×${h})`, w + 'x' + h)));
  const setDev = v => { const d = Scenes.DEVICES.find(x => x[1] + 'x' + x[2] === v); if (d) { W0.w = d[1]; W0.h = d[2]; $('dev').value = v; } };
  setDev('1179x2556');
  if (PHONE) setDev(Math.round(Math.min(screen.width, screen.height) * devicePixelRatio) + 'x' + Math.round(Math.max(screen.width, screen.height) * devicePixelRatio)); // tự nhận máy đang dùng
  try { const o = JSON.parse(localStorage.getItem(KEY + ':wall')); if (o) { setDev(o.w + 'x' + o.h); if (Scenes.TOP[o.top]) W0.top = o.top; W0.lock = o.lock !== false; W0.on = !!o.on; if (['27', '26', '16', '15'].includes(o.ios)) W0.ios = o.ios; } } catch (e) { /* bỏ qua */ }
  $('gap').value = W0.top; $('lockOn').checked = W0.lock;
  const saveWall = () => { try { localStorage.setItem(KEY + ':wall', JSON.stringify(W0)); } catch (e) { /* bỏ qua */ } };
  $('dev').onchange = e => { setDev(e.target.value); saveWall(); paintAll(); };
  $('ios').onchange = e => { W0.ios = e.target.value; saveWall(); drawLock(); };
  $('gap').onchange = e => { W0.top = e.target.value; saveWall(); paintAll(); };
  $('lockOn').onchange = e => { W0.lock = e.target.checked; saveWall(); drawLock(); };
  function drawLock() { // lớp xem thử, không nằm trong ảnh tải về
    const d = new Date(); $('lock').hidden = !(wall && W0.lock); $('lock').dataset.ios = W0.ios; $('ios').value = W0.ios; $('lkW').hidden = W0.top !== 'widget'; $('lkBtn').hidden = W0.h / W0.w < 2;
    $('lkD').textContent = `${info.thu}, ${info.d} tháng ${info.m}`; $('lkT').textContent = `${d.getHours()}:${two(d.getMinutes())}`;
  }
  function format() { wall = true; $('stage').classList.add('phone'); if (day) paintAll(); } // luôn là hình nền điện thoại
  $('prev').onclick = () => shift(-1); $('next').onclick = () => shift(1); $('today').onclick = () => go(now()); $('goto').onchange = e => go(parse(e.target.value));
  addEventListener('hashchange', () => { const p = parse(location.hash); if (p && iso(p) !== iso(day)) go(p, false); });
  const FIELDS = ['newText', 'scope', 'mkName', 'mkD', 'mkM', 'mkL', 'cvD', 'cvM', 'cvY', 'lsName', 'lsSex', 'lsCal', 'lsD', 'lsM', 'lsY', 'lsH', 'cName'];
  async function start(d) {
    d = d || {}; $('cvY').value = now().y; (d.f || []).forEach(([k, v]) => { if (FIELDS.includes(k)) $(k).value = v; });
    const s = 'Tháng Mười Một ngọ hợi ẩỹợđ 0123456789';
    await Promise.race([Promise.all([`500 40px ${Scenes.SANS}`, `700 40px ${Scenes.SANS}`, `800 100px ${Scenes.SERIF}`, `italic 600 40px ${Scenes.SERIF}`].map(f => document.fonts.load(f, s))), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
    format(); const first = parse(d.day) || parse(location.hash) || now(); tab = first.m === 12 ? 'Giáng sinh' : first.m < 3 ? 'Tết' : 'Dễ thương';
    drawGrid(); drawMarks(); refreshUndo(); go(first);
  }
  // Ảnh đã lưu từ trước mà quá nặng thì nén lại một lần, lúc trang rảnh
  setTimeout(async () => {
    let doi = 0;
    for (const [id, src] of Object.entries(S.images)) {
      const kieu = id[0] === 'b' ? 'nen' : 'sticker'; if (NenAnh.byte(src) <= NenAnh.KIEU[kieu].nguong * 1.4) continue;
      try { const v = await NenAnh.nen(src, kieu); if (NenAnh.byte(v) < NenAnh.byte(src) * .8) { S.images[id] = v; doi++; } } catch (e) { /* giữ ảnh cũ */ }
    }
    if (doi) { Stickers.clearCache && Stickers.clearCache(); store(); paintAll(); drawGrid(); }
  }, 2500);
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ day: iso(day), wall, f: FIELDS.map(k => [k, $(k).value]) }));
  hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
}
