/* Kho sticker vẽ sẵn (SVG 120x120) và bộ dựng sticker thành canvas.
   Muốn thêm mẫu: thêm một mục [id, tên, nhóm, phần ruột SVG] vào LIB. */
(function (root) {
  const petals = (n, r, col, cy = 60) => Array.from({ length: n }, (_, i) => `<ellipse cx="60" cy="${cy - r}" rx="${r * .62}" ry="${r * .8}" fill="${col}" transform="rotate(${i * 360 / n} 60 ${cy})"/>`).join('');
  const eyes = (y, d = 12, c = '#3b2a22') => `<circle cx="${60 - d}" cy="${y}" r="3.6" fill="${c}"/><circle cx="${60 + d}" cy="${y}" r="3.6" fill="${c}"/><path d="M55 ${y + 7}q5 5 10 0" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const cheeks = (y, d = 20) => `<circle cx="${60 - d}" cy="${y}" r="5" fill="#ff9d9d" opacity=".7"/><circle cx="${60 + d}" cy="${y}" r="5" fill="#ff9d9d" opacity=".7"/>`;
  const star = (R, r, col, cy = 60) => `<polygon fill="${col}" stroke="${col}" stroke-width="6" stroke-linejoin="round" points="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; return (60 + Math.cos(a) * k).toFixed(1) + ',' + (cy + Math.sin(a) * k).toFixed(1); }).join(' ')}"/>`;

  const LIB = [
    ['caythong', 'Cây thông', 'Giáng sinh', `<rect x="53" y="96" width="14" height="16" fill="#7b4a2c"/><path d="M60 14 84 48H36z" fill="#3aa36b"/><path d="M60 32 93 74H27z" fill="#2f915d"/><path d="M60 54 102 100H18z" fill="#25804f"/><path d="M42 48q20 12 36 0M33 74q28 16 54 0" stroke="#ffe08a" stroke-width="4" fill="none"/><circle cx="50" cy="66" r="5" fill="#ff5c52"/><circle cx="74" cy="88" r="5.500" fill="#ffd34d"/><circle cx="44" cy="90" r="5.500" fill="#7fd0ff"/><path d="m60 5 3 7 7 .6-5.400 4.800 1.800 7.200L60 20.700l-6.400 3.900 1.800-7.200L50 12.600l7-.6z" fill="#ffd034"/>`],
    ['munoel', 'Mũ Noel', 'Giáng sinh', `<path d="M20 86C24 42 52 18 84 26c14 4 18 24 18 40-8-14-14-18-20-18 8 14 12 26 14 38z" fill="#e0342f"/><path d="M38 84c4-26 18-42 36-48" stroke="#b72220" stroke-width="4" fill="none"/><rect x="12" y="80" width="92" height="22" rx="11" fill="#fff"/><rect x="12" y="92" width="92" height="10" rx="5" fill="#e3ebf5"/><circle cx="102" cy="70" r="13" fill="#fff"/><path d="M93 76q8 7 18 2" stroke="#d6e0ec" stroke-width="3" fill="none"/>`],
    ['quatang', 'Hộp quà', 'Giáng sinh', `<rect x="22" y="52" width="76" height="56" rx="6" fill="#e2433b"/><rect x="16" y="38" width="88" height="20" rx="6" fill="#f25b50"/><rect x="52" y="38" width="16" height="70" fill="#ffd45a"/><path d="M60 38C30 36 28 12 44 14c12 2 16 14 16 24 0-10 4-22 16-24 16-2 14 22-16 24z" fill="none" stroke="#ffc22e" stroke-width="7" stroke-linejoin="round"/>`],
    ['nguoituyet', 'Người tuyết', 'Giáng sinh', `<circle cx="60" cy="82" r="30" fill="#f3f8ff"/><path d="M34 96a30 30 0 0 0 52 0q-26 12-52 0" fill="#d5e4f5"/><circle cx="60" cy="44" r="21" fill="#f8fbff"/><path d="M42 58q18 12 36 0l2 8q-20 12-40 0z" fill="#e2433b"/><path d="M72 64l10 20-9 2-7-20z" fill="#c72f2a"/><rect x="36" y="22" width="48" height="6" rx="3" fill="#2f3b63"/><rect x="45" y="5" width="30" height="20" rx="3" fill="#3a487a"/><rect x="45" y="17" width="30" height="5" fill="#e2433b"/><circle cx="53" cy="40" r="3" fill="#2c2c3a"/><circle cx="67" cy="40" r="3" fill="#2c2c3a"/><path d="M60 45l16 4-16 3z" fill="#ff9036"/><circle cx="60" cy="80" r="3" fill="#2f3b63"/><circle cx="60" cy="92" r="3" fill="#2f3b63"/>`],
    ['chuong', 'Chuông', 'Giáng sinh', `<circle cx="60" cy="98" r="10" fill="#c5831a"/><path d="M26 90c10-8 10-22 12-36 2-15 11-23 22-23s20 8 22 23c2 14 2 28 12 36z" fill="#ffc83a"/><path d="M46 50c2-8 7-11 12-12" stroke="#fff2bd" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="22" y="86" width="76" height="10" rx="5" fill="#eaa91e"/><path d="M60 32C40 36 24 30 30 16c12-2 24 4 30 16 6-12 18-18 30-16 6 14-10 20-30 16z" fill="#35965a"/><circle cx="55" cy="28" r="6" fill="#e2433b"/><circle cx="66" cy="28" r="6" fill="#e2433b"/>`],
    ['bongtuyet', 'Bông tuyết', 'Giáng sinh', `<g stroke="#4da7e8" stroke-width="7" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path transform="rotate(${a} 60 60)" d="M60 12V108M47 22l13 13 13-13M47 98l13-13 13 13"/>`).join('')}</g><circle cx="60" cy="60" r="8" fill="#d5efff"/>`],

    ['hoamai', 'Hoa mai', 'Tết', `${petals(5, 28, '#ffcb1f')}${petals(5, 16, '#ffe27a')}<circle cx="60" cy="60" r="9" fill="#d67d11"/>${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a + 36} 60 60)" d="M60 52V38" stroke="#c0660b" stroke-width="2.500"/><circle transform="rotate(${a + 36} 60 60)" cx="60" cy="37" r="3" fill="#c0660b"/>`).join('')}`],
    ['hoadao', 'Hoa đào', 'Tết', `${petals(5, 28, '#ff8fab')}${petals(5, 16, '#ffc2d1')}<circle cx="60" cy="60" r="8" fill="#d8345f"/>${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a + 36} 60 60)" d="M60 52V38" stroke="#c72e57" stroke-width="2.500"/><circle transform="rotate(${a + 36} 60 60)" cx="60" cy="37" r="3" fill="#ffe27a"/>`).join('')}`],
    ['lixi', 'Bao lì xì', 'Tết', `<rect x="28" y="12" width="64" height="98" rx="8" fill="#d9201f"/><path d="M28 20a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v12Q60 56 28 32z" fill="#b51417"/><circle cx="60" cy="68" r="21" fill="#ffce47"/><circle cx="60" cy="68" r="16" fill="none" stroke="#d9901b" stroke-width="2.500"/><text x="60" y="77" font-family="sans-serif" font-weight="700" font-size="25" text-anchor="middle" fill="#b51417">Lộc</text><path d="M40 98h40" stroke="#ffce47" stroke-width="3"/>`.replace('font-size="25"', 'font-size="15"').replace('y="77"', 'y="73"')],
    ['banhchung', 'Bánh chưng', 'Tết', `<rect x="18" y="24" width="84" height="80" rx="9" fill="#2f8a47"/><path d="M18 50h84M18 78h84M46 24v80M74 24v80" stroke="#f4dc9a" stroke-width="5"/><path d="M26 32l12 10M84 88l10 8M54 58l12 12" stroke="#51ab64" stroke-width="3"/><rect x="34" y="42" width="52" height="42" rx="4" fill="#d9201f"/><text x="60" y="70" font-family="sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="#ffe08a">Tết</text>`],
    ['denlong', 'Đèn lồng', 'Tết', `<path d="M60 6v14M60 92v10" stroke="#e8a92a" stroke-width="4"/><path d="M54 100v14M60 100v16M66 100v14" stroke="#ffc93c" stroke-width="3.500"/><ellipse cx="60" cy="56" rx="42" ry="34" fill="#e0302a"/><ellipse cx="60" cy="56" rx="26" ry="34" fill="none" stroke="#ff8d6b" stroke-width="3"/><path d="M60 22v68" stroke="#ff8d6b" stroke-width="3"/><rect x="42" y="16" width="36" height="10" rx="4" fill="#ffc93c"/><rect x="42" y="86" width="36" height="10" rx="4" fill="#ffc93c"/>`],
    ['phao', 'Pháo hoa', 'Tết', `<g stroke-linecap="round" stroke-width="6">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 60 60)" d="M60 42V${i % 2 ? 24 : 14}" stroke="${['#ff5a4f', '#ffc42e', '#45b4f0'][i % 3]}"/>`).join('')}</g>${Array.from({ length: 12 }, (_, i) => `<circle transform="rotate(${i * 30 + 15} 60 60)" cx="60" cy="${i % 2 ? 32 : 22}" r="3.500" fill="${['#ffc42e', '#f77fb0'][i % 2]}"/>`).join('')}<circle cx="60" cy="60" r="8" fill="#ffc42e"/>`],

    ['denongsao', 'Đèn ông sao', 'Lễ hội', `<path d="M60 100v18" stroke="#9a6334" stroke-width="5"/><circle cx="60" cy="56" r="45" fill="none" stroke="#ffc42e" stroke-width="5"/>${star(40, 17, '#e8372c', 56)}<path d="M60 16 60 56 98 44M60 56 84 90M60 56 36 90M60 56 22 44" stroke="#ffd86b" stroke-width="3" fill="none"/><circle cx="60" cy="56" r="8" fill="#ffd86b"/>`],
    ['banhtrungthu', 'Bánh trung thu', 'Lễ hội', `${petals(8, 32, '#c97a2b')}<circle cx="60" cy="60" r="38" fill="#e09a43"/><circle cx="60" cy="60" r="29" fill="none" stroke="#b2641d" stroke-width="3.500"/>${petals(6, 13, '#c97a2b')}<circle cx="60" cy="60" r="6" fill="#ffd98f"/>`],
    ['tho', 'Thỏ ngọc', 'Lễ hội', `<ellipse cx="44" cy="30" rx="10" ry="26" fill="#fff" stroke="#e6d9e6" stroke-width="2"/><ellipse cx="76" cy="30" rx="10" ry="26" fill="#fff" stroke="#e6d9e6" stroke-width="2"/><ellipse cx="44" cy="32" rx="4.500" ry="18" fill="#ffb5c8"/><ellipse cx="76" cy="32" rx="4.500" ry="18" fill="#ffb5c8"/><ellipse cx="60" cy="76" rx="38" ry="33" fill="#fff" stroke="#e6d9e6" stroke-width="2"/>${eyes(74, 14)}${cheeks(84, 24)}`],
    ['banhkem', 'Bánh sinh nhật', 'Lễ hội', `<rect x="57" y="24" width="6" height="22" fill="#6bb8f2"/><path d="M60 8q9 10 0 17-9-7 0-17" fill="#ff9d2e"/><rect x="24" y="46" width="72" height="58" rx="10" fill="#f9c6d3"/><path d="M24 62V54a10 10 0 0 1 10-10h52a10 10 0 0 1 10 10v8q-6 14-12 0-6 16-12 0-6 14-12 0-6 16-12 0-6 14-12 0-6 14-12 0" fill="#fff6ee"/><path d="M24 84h72" stroke="#e8839f" stroke-width="6"/><rect x="14" y="102" width="92" height="8" rx="4" fill="#d9b48b"/>`],
    ['bongbay', 'Bóng bay', 'Lễ hội', `<path d="M42 70q6 24 18 44M78 64q-6 26-18 50" stroke="#8a7a70" stroke-width="2.500" fill="none"/><ellipse cx="42" cy="42" rx="25" ry="30" fill="#ff6a5e"/><path d="M38 71h8l-4-5z" fill="#d94a40"/><ellipse cx="78" cy="36" rx="25" ry="30" fill="#4aa8ee"/><path d="M74 65h8l-4-5z" fill="#2f86c8"/><path d="M28 34q3-10 11-12M64 28q3-10 11-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`],
    ['cograng', 'Dây cờ', 'Lễ hội', `<path d="M4 30q56 38 112 0" stroke="#8a5a34" stroke-width="4" fill="none"/>${[[14, 37, '#e8433b', 14], [36, 46, '#ffc42e', 6], [60, 49, '#3f9fe0', 0], [84, 46, '#3aa36b', -6], [106, 37, '#f2789f', -14]].map(([x, y, c, a]) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 10} ${y - 2}h20l-10 28z" fill="${c}"/>`).join('')}`],

    ['meo', 'Mèo con', 'Dễ thương', `<path d="M24 58 22 20l26 16h24l26-16-2 38z" fill="#f7a64a"/><ellipse cx="60" cy="68" rx="42" ry="35" fill="#f9b25e"/><path d="M29 30l3 16 10-8zM91 30l-3 16-10-8z" fill="#ffc9c0"/><path d="M60 34v14M48 36l3 11M72 36l-3 11" stroke="#d97d20" stroke-width="5" stroke-linecap="round"/>${eyes(68, 17)}<path d="M12 68l18 3M12 82l18-3M108 68l-18 3M108 82l-18-3" stroke="#a8651e" stroke-width="2.500"/>${cheeks(80, 27)}`],
    ['trauvang', 'Trâu nhỏ', 'Dễ thương', `<path d="M34 40C8 40 6 16 18 10c0 14 12 18 26 18M86 40c26 0 28-24 16-30 0 14-12 18-26 18" fill="#f0e2c4"/><ellipse cx="22" cy="52" rx="14" ry="8" fill="#7b6a68"/><ellipse cx="98" cy="52" rx="14" ry="8" fill="#7b6a68"/><rect x="30" y="26" width="60" height="68" rx="28" fill="#8d7b78"/><ellipse cx="60" cy="86" rx="29" ry="20" fill="#e6b9ae"/><circle cx="50" cy="84" r="4" fill="#8a4f47"/><circle cx="70" cy="84" r="4" fill="#8a4f47"/><circle cx="46" cy="56" r="4.500" fill="#2e2222"/><circle cx="74" cy="56" r="4.500" fill="#2e2222"/><path d="M52 96q8 5 16 0" stroke="#8a4f47" stroke-width="3" fill="none"/>`],
    ['may', 'Đám mây', 'Dễ thương', `<path d="M30 92a22 22 0 0 1-2-44 30 30 0 0 1 57-6 25 25 0 0 1 5 50z" fill="#d9efff"/><path d="M30 86a19 19 0 0 1 0-37 28 28 0 0 1 53-5 22 22 0 0 1 6 42z" fill="#f6fcff"/>${eyes(66, 14)}${cheeks(76, 24)}`],
    ['mattroi', 'Mặt trời', 'Dễ thương', `<g fill="#ffb01f">${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36} 60 60)" d="M50 28h20L60 6z"/>`).join('')}</g><circle cx="60" cy="60" r="34" fill="#ffd34a"/>${eyes(57, 13)}${cheeks(68, 21)}`],
    ['trasua', 'Trà sữa', 'Dễ thương', `<path d="M66 6 58 40" stroke="#ef5a74" stroke-width="7"/><path d="M30 36h60l-8 72a6 6 0 0 1-6 5H44a6 6 0 0 1-6-5z" fill="#e3b98d"/><path d="M36 86h48l-3 22a6 6 0 0 1-5 5H44a6 6 0 0 1-5-5z" fill="#cf9a68"/>${[[46, 104], [58, 106], [70, 104], [52, 95], [65, 95], [76, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3a221a"/>`).join('')}<rect x="24" y="28" width="72" height="13" rx="6.500" fill="#fff4e6"/>${eyes(62, 11)}`],
    ['caphe', 'Cà phê', 'Dễ thương', `<path d="M44 34q-8-10 0-20M62 34q-8-10 0-20" stroke="#c9b8a8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M86 56h8a15 15 0 0 1 0 30H82" fill="none" stroke="#c0503c" stroke-width="8"/><path d="M20 44h68v34a26 26 0 0 1-26 26H46a26 26 0 0 1-26-26z" fill="#dd6650"/><ellipse cx="54" cy="46" rx="34" ry="8" fill="#5a3322"/><path d="M54 66c-6-9-19-2-12 9 3 5 12 11 12 11s9-6 12-11c7-11-6-18-12-9" fill="#fff1e4"/>`],

    ['tim', 'Trái tim', 'Trang trí', `<path d="M60 106C20 78 8 58 12 38 17 14 48 10 60 34 72 10 103 14 108 38c4 20-8 40-48 68z" fill="#f0405a"/><path d="M26 46q0-16 15-18" stroke="#ffc4cd" stroke-width="7" stroke-linecap="round" fill="none"/>`],
    ['ngoisao', 'Ngôi sao', 'Trang trí', `${star(46, 22, '#ffc62f', 63)}<path d="M44 58l12-4 6-13" stroke="#fff3c4" stroke-width="6" stroke-linecap="round" fill="none"/>`],
    ['hoasen', 'Hoa sen', 'Trang trí', `<g fill="#f48ab0"><path d="M60 98C20 96 8 70 8 56c24 2 42 16 52 42zM60 98c40-2 52-28 52-42-24 2-42 16-52 42z"/></g><g fill="#fbb3ca"><path d="M60 98C30 84 24 54 30 32c22 12 32 36 30 66zM60 98c30-14 36-44 30-66-22 12-32 36-30 66z"/></g><path d="M60 98C40 74 42 38 60 16c18 22 20 58 0 82z" fill="#ffd9e5"/><path d="M60 98V60" stroke="#f48ab0" stroke-width="3"/>`],
    ['lap', 'Lấp lánh', 'Trang trí', `<g fill="#ffcb3a"><path d="M52 18q5 34 38 40-33 6-38 40-5-34-38-40 33-6 38-40z"/><path d="M92 8q2 14 16 17-14 3-16 17-2-14-16-17 14-3 16-17zM92 78q2 13 14 15-12 3-14 16-2-13-14-16 12-2 14-15z"/></g>`],
    ['ghim', 'Ghim giấy', 'Trang trí', `<path d="M60 62v48" stroke="#8d99a6" stroke-width="5" stroke-linecap="round"/><ellipse cx="60" cy="62" rx="26" ry="10" fill="#c22a30"/><path d="M44 30h32l5 30a21 8 0 0 1-42 0z" fill="#e23d42"/><ellipse cx="60" cy="28" rx="24" ry="11" fill="#f2575a"/><ellipse cx="54" cy="25" rx="9" ry="3.500" fill="#ffb0ae"/>`],
    ['bangdinh', 'Băng dính', 'Trang trí', `<g transform="rotate(-14 60 60)"><path d="M6 46l5 5-5 5 5 5-5 5 5 5-5 5h108l-5-5 5-5-5-5 5-5-5-5 5-5z" fill="#ffd9a0" opacity=".94"/><g fill="#f28b5e">${[20, 40, 60, 80, 100].map(x => `<circle cx="${x}" cy="61" r="5"/>`).join('')}</g></g>`]
  ];
  const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120">${inner}</svg>`;
  const byId = {}; LIB.forEach(([id, ten, nhom, s]) => byId[id] = { id, ten, nhom, src: 'data:image/svg+xml,' + encodeURIComponent(svg(s)) });
  const EMOJI = '🎄 🎅 🎁 ⛄ 🔔 ⭐ 🎉 🎂 🎈 🧧 🐎 🐐 🏮 🌸 🌻 🌙 ☀️ 🌈 ☕ 🍜 ❤️ 💛 😍 😂 🥳 😎 💪 🙏 📌 ✈️ 🏖️ ⚽ 📚 💼 💰 🚗 🐶 🐱 🍀 🔥'.split(' ');
  const FONTS = { sans: Scenes.SANS, serif: Scenes.SERIF };

  const imgs = {};
  function loadImg(src) {
    return imgs[src] || (imgs[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[src]; no(new Error('Không đọc được ảnh')); }; i.src = src; }));
  }
  const cache = new Map();
  // Trả về canvas của sticker, đã cắt sát và thêm viền trắng nếu bật
  async function raster(s, images) {
    const key = [s.kind, s.v, s.ol ? 1 : 0, s.color, s.font].join('|');
    if (cache.has(key)) return cache.get(key);
    // Sticker ảnh và SVG vẽ ở cạnh dài tới 720 px để nét trên màn hình điện thoại; viền trắng co giãn theo (f)
    let f = 1, pad = 26; const c = document.createElement('canvas'), x = c.getContext('2d');
    if (s.kind === 'svg' || s.kind === 'img') {
      const src = s.kind === 'svg' ? byId[s.v] && byId[s.v].src : images[s.v]; if (!src) return null;
      const im = await loadImg(src), dai = Math.max(im.width, im.height), R = s.kind === 'svg' ? 720 : Math.max(440, Math.min(720, dai)), k = R / dai;
      f = R / 440; pad = Math.round(26 * f);
      c.width = im.width * k + pad * 2; c.height = im.height * k + pad * 2; x.drawImage(im, pad, pad, im.width * k, im.height * k);
    } else {
      const em = s.kind === 'emoji', f = em ? '330px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' : `800 120px ${FONTS[s.font] || FONTS.sans}`;
      if (!em) await document.fonts.load(f, s.v).catch(() => {});
      x.font = f; const w = Math.ceil(x.measureText(s.v || ' ').width); c.width = w + pad * 2 + (em ? 0 : 12); c.height = (em ? 400 : 160) + pad * 2;
      x.font = f; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = s.color || '#c4181d'; x.fillText(s.v, c.width / 2, c.height / 2 + (em ? 18 : 4));
    }
    let out = c;
    if (s.ol) {
      const m = document.createElement('canvas'); m.width = c.width; m.height = c.height; const y = m.getContext('2d');
      y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, m.width, m.height);
      out = document.createElement('canvas'); out.width = c.width; out.height = c.height; const z = out.getContext('2d');
      for (let i = 0; i < 28; i++) z.drawImage(m, Math.cos(i * Math.PI / 14) * 15 * f, Math.sin(i * Math.PI / 14) * 15 * f);
      z.drawImage(c, 0, 0);
    }
    cache.set(key, out); if (cache.size > 150) cache.delete(cache.keys().next().value);
    return out;
  }
  function paint(ctx, s, cv, g) { // g: bố cục từ Scenes.render, sticker đi theo thẻ lịch
    const w = s.size, h = w * cv.height / cv.width;
    ctx.save(); ctx.scale(g.px / 1080, g.px / 1080); ctx.translate(540 - 540 * g.k, g.oy); ctx.scale(g.k, g.k); ctx.translate(s.x, s.y); ctx.rotate(s.rot * Math.PI / 180); if (s.flip) ctx.scale(-1, 1);
    ctx.globalAlpha = s.op; if (s.ol) { ctx.shadowColor = 'rgba(30,15,5,.32)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; }
    ctx.drawImage(cv, -w / 2, -h / 2, w, h); ctx.restore();
  }
  root.Stickers = { LIB: Object.values(byId), byId, EMOJI, FONTS, raster, paint, loadImg };
})(this);
