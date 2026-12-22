/* Vẽ hình nền Lịch Việt ngay khi được gọi, dùng cùng mã vẽ với trang web.
   anh({ cfg, ngay: 'yyyy-mm-dd', w, h }) trả về Buffer JPEG. Cần gói @napi-rs/canvas. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { createCanvas, GlobalFonts, Image: SkImage } = require('@napi-rs/canvas');

const FONT = path.join(__dirname, 'fonts');
for (const f of fs.readdirSync(FONT)) GlobalFonts.registerFromPath(path.join(FONT, f), f.startsWith('Google') ? 'Google Sans' : 'Playfair Display');

// Ảnh kiểu trình duyệt: nhận cả data:image/svg+xml chưa mã hoá base64
class Image extends SkImage {
  set src(v) {
    if (typeof v === 'string' && v.startsWith('data:')) { const [h, d] = v.split(','); v = h.includes(';base64') ? Buffer.from(d, 'base64') : Buffer.from(decodeURIComponent(d)); }
    super.src = v;
  }
  get src() { return super.src; }
}
const ctx = vm.createContext({
  console, Image, Math, JSON, Promise, Map, Set, Object, Array, String, Number, Buffer, encodeURIComponent, decodeURIComponent, setTimeout,
  document: { createElement: () => createCanvas(1, 1), fonts: { load: async () => [] } }
});
for (const f of ['lunar', 'scenes', 'mau', 'stickers']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
const { Lunar: L, Scenes, Stickers } = ctx, two = L.two;

const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return null; const r = L.jdToDate(L.jdFromDate(+m[3], +m[2], +m[1])); return r.d === +m[3] && r.m === +m[2] ? r : null; };
const scopes = o => [`d:${o.y}-${two(o.m)}-${two(o.d)}`, `y:${two(o.m)}-${two(o.d)}`, 'm:' + o.m, 'all'];
const pick = (map, o, def) => scopes(o).map(k => (map || {})[k]).find(Boolean) || def;

async function anh({ cfg = {}, ngay, w, h }) {
  const o = parse(ngay); if (!o) throw new Error('ngày không hợp lệ');
  const i = L.dayInfo(o.d, o.m, o.y), wall = cfg.wall || {}, top = Object.hasOwn(Scenes.TOP, wall.top) ? wall.top : 'clock';
  const W = Math.min(2000, Math.max(300, +w || +wall.w || 1179)), H = Math.min(4400, Math.max(500, +h || +wall.h || 2556));
  const images = cfg.images || {}, b = pick(cfg.bg, o, 'auto'), kieu = pick(cfg.kieu, o, 'bloc');
  let img = null; if (b.startsWith('img:') && images[b.slice(4)]) img = await Stickers.loadImg(images[b.slice(4)]).catch(() => null);
  const scene = b === 'auto' || b.startsWith('img:') || !Scenes.SCENES[b] ? Scenes.autoScene(i) : b;
  const c = createCanvas(W, H), g = Scenes.render(c, i, scene, { w: W, h: H, top }, img, Object.hasOwn(Scenes.LAYOUTS, kieu) ? kieu : 'bloc', { marks: Array.isArray(cfg.marks) ? cfg.marks : [] });
  const keys = scopes(o), x = c.getContext('2d');
  for (const s of (cfg.stickers || []).filter(s => keys.includes(s.scope))) {
    if (s.kind === 'emoji') continue; // máy chủ không có phông emoji màu
    const r = await Stickers.raster({ op: 1, rot: 0, size: 240, ...s }, images).catch(() => null);
    if (r) Stickers.paint(x, { op: 1, rot: 0, size: 240, ...s }, r, g);
  }
  return c.toBuffer('image/jpeg', 92);
}
module.exports = { anh, parse };
