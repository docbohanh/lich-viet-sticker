/* Nền minh hoạ và tờ lịch, vẽ hoàn toàn bằng canvas.
   Toạ độ tính theo khung thẻ rộng 1080 x cao 1556. Khi làm hình nền, thẻ được thu nhỏ k lần và đẩy xuống oy
   để chừa chỗ cho đồng hồ; L và R là mép trái, phải của ảnh tính theo toạ độ thẻ. */
(function (root) {
  const W = 1080, TAU = Math.PI * 2;
  const SANS = '"Google Sans", system-ui, sans-serif', SERIF = '"Playfair Display", Georgia, serif';

  function rng(seed) {
    return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function sky(c, H, ...cols) {
    const g = c.createLinearGradient(0, 0, 0, H);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function hill(c, H, y, amp, len, ph, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) c.lineTo(x, y + Math.sin(x / len + ph) * amp + Math.sin(x / len * 2.3 + ph) * amp * .35);
    c.lineTo(W, H); c.fill();
  }
  function poly(c, col, ...p) { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

  function pine(c, x, y, h, col, snow) {
    c.fillStyle = '#4a3026'; c.fillRect(x - h * .03, y - h * .1, h * .06, h * .1);
    for (let i = 0; i < 4; i++) {
      const top = y - h + i * h * .19, bot = top + h * .34, w = h * (.13 + i * .062);
      c.fillStyle = col; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + w * .35, bot - h * .08, x + w, bot);
      c.quadraticCurveTo(x, bot + h * .045, x - w, bot); c.quadraticCurveTo(x - w * .35, bot - h * .08, x, top); c.fill();
      if (snow) {
        c.fillStyle = '#eef5ff'; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + w * .28, bot - h * .14, x + w * .62, bot - h * .055);
        c.quadraticCurveTo(x + w * .25, bot - h * .09, x + w * .1, bot - h * .03); c.quadraticCurveTo(x - w * .1, bot - h * .12, x - w * .5, bot - h * .06);
        c.quadraticCurveTo(x - w * .2, bot - h * .15, x, top); c.fill();
      }
    }
  }
  function house(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#7d3b2c'; c.fillRect(-50, -58, 100, 58);
    poly(c, '#e9f2fd', [-66, -54], [0, -112], [66, -54], [56, -48], [0, -94], [-56, -48]);
    poly(c, '#5f2a22', [-52, -52], [0, -96], [52, -52]);
    c.fillStyle = '#ffd675'; c.fillRect(-36, -42, 24, 22); c.fillRect(12, -42, 24, 22); dot(c, 0, -68, 9, '#ffd675');
    c.fillStyle = '#3c1b18'; rr(c, -9, -30, 18, 30, [9, 9, 0, 0]); c.fill();
    c.fillStyle = '#5f2a22'; c.fillRect(26, -112, 14, 34); c.fillStyle = '#e9f2fd'; c.fillRect(23, -116, 20, 8);
    c.restore();
  }
  function flake(c, x, y, r, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = r * .09; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r);
      c.moveTo(0, -r * .55); c.lineTo(r * .25, -r * .8); c.moveTo(0, -r * .55); c.lineTo(-r * .25, -r * .8); c.stroke();
    }
    c.restore();
  }
  function flower(c, x, y, r, col, core, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot);
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = col; c.beginPath(); c.ellipse(0, -r * .58, r * .42, r * .5, 0, 0, TAU); c.fill(); }
    dot(c, 0, 0, r * .22, core);
    for (let i = 0; i < 7; i++) dot(c, Math.cos(i * TAU / 7) * r * .4, Math.sin(i * TAU / 7) * r * .4, r * .06, core);
    c.restore();
  }
  // Cành hoa: sx = 1 mọc từ góc trái, -1 từ góc phải
  function branch(c, x, y, sx, s, cols, core, seed) {
    const R = rng(seed); c.save(); c.translate(x, y); c.scale(sx * s, s);
    c.strokeStyle = '#5a3226'; c.lineCap = 'round'; c.lineJoin = 'round';
    const twigs = [[[-40, 20], [90, 60], [190, 40], [320, 90]], [[90, 60], [150, 130], [160, 220]], [[190, 40], [250, 0], [330, -10]], [[150, 130], [230, 160], [280, 220]], [[-20, 24], [40, 130], [40, 260], [80, 340]]];
    twigs.forEach((t, i) => { c.lineWidth = i ? 9 : 17; c.beginPath(); t.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); });
    twigs.forEach(t => t.forEach(p => { for (let k = 0; k < 3; k++) flower(c, p[0] + (R() - .5) * 70, p[1] + (R() - .5) * 60, 19 + R() * 17, cols[Math.floor(R() * cols.length)], core, R() * 6); }));
    c.restore();
  }
  function lantern(c, x, top, len, s, col = '#d7261e') {
    c.strokeStyle = '#f0bd4c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, top); c.lineTo(x, top + len); c.stroke();
    c.save(); c.translate(x, top + len + 52 * s); c.scale(s, s);
    glow(c, 0, 0, 120, 'rgba(255,190,80,.4)');
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 58, 46, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,214,120,.65)'; c.lineWidth = 3;
    [20, 42].forEach(r => { c.beginPath(); c.ellipse(0, 0, r, 46, 0, 0, TAU); c.stroke(); });
    c.fillStyle = '#f0bd4c'; rr(c, -25, -56, 50, 14, 4); c.fill(); rr(c, -25, 42, 50, 14, 4); c.fill();
    c.fillRect(-2, 56, 4, 20); [-9, -3, 3, 9].forEach(d => c.fillRect(d - 1.5, 74, 3, 42)); c.restore();
  }
  // Dây treo đèn cho hình nền: vắt ngang ngay trên thẻ, không cắt qua vùng đồng hồ
  const garlandY = (x, L, R, y) => { const t = (x - L) / (R - L); return y - 20 + 4 * t * (1 - t) * 34; };
  function garland(c, L, R, y) {
    c.strokeStyle = '#f0bd4c'; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 40; i++) { const x = L + (R - L) * i / 40; c.lineTo(x, garlandY(x, L, R, y)); } c.stroke();
  }
  function starLantern(c, x, y, r) {
    glow(c, x, y, r * 2.2, 'rgba(255,190,90,.5)');
    c.strokeStyle = '#ffdf8e'; c.lineWidth = r * .08; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, k = i % 2 ? r * .42 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
    c.closePath(); c.fillStyle = '#e2392b'; c.fill(); c.lineWidth = r * .06; c.stroke(); dot(c, x, y, r * .17, '#ffdf8e');
  }
  function cloud(c, x, y, s, col) {
    c.fillStyle = col; c.beginPath();
    [[0, 0, 46], [50, -22, 54], [108, -6, 46], [152, 10, 30], [-44, 12, 30]].forEach(([a, b, r]) => { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); });
    c.fill(); rr(c, x - 74 * s, y + 8 * s, 258 * s, 36 * s, 18 * s); c.fill();
  }
  function lotus(c, x, y, s, a = '#f58fb2', b = '#ffd0df') {
    c.save(); c.translate(x, y); c.scale(s, s);
    const petal = (ang, l, w, col) => { c.save(); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -l * .3, w * .8, -l * .75, 0, -l); c.bezierCurveTo(-w * .8, -l * .75, -w, -l * .3, 0, 0); c.fill(); c.restore(); };
    [-1.25, 1.25].forEach(k => petal(k, 82, 24, a)); [-.85, .85].forEach(k => petal(k, 94, 30, a)); [-.45, .45].forEach(k => petal(k, 102, 32, b)); petal(0, 106, 32, a); [-.22, .22].forEach(k => petal(k, 76, 24, b));
    c.restore();
  }
  function pad(c, x, y, w, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, w * .3, 0, .25, TAU - .05); c.lineTo(x, y); c.fill(); }

  const snowCap = (c, oy) => {
    c.fillStyle = '#f4f9ff'; c.beginPath(); c.moveTo(70, oy + 262); c.quadraticCurveTo(62, oy + 212, 130, oy + 214);
    c.bezierCurveTo(300, oy + 170, 420, oy + 224, 540, oy + 200); c.bezierCurveTo(690, oy + 168, 820, oy + 224, 950, oy + 212);
    c.quadraticCurveTo(1018, oy + 212, 1010, oy + 262);
    for (let i = 0, x = 1010; i < 10; i++, x -= 94) c.quadraticCurveTo(x - 47, oy + (i % 2 ? 230 : 262), x - 94, oy + 246);
    c.fill();
  };

  const SCENES = {
    noel: {
      ten: 'Đêm Giáng sinh', cap: '#e9f0ff', p: { ink: '#1c2752', bar: '#1c2752', barInk: '#fff1cf' },
      draw(c, H, oy, clear = 0) { // clear: hình nền điện thoại, để trống nền phía trên cho đồng hồ
        sky(c, H, '#101b45', '#24407c', '#5b82b8'); const R = rng(5);
        for (let i = 0; i < 120; i++) { const x = R() * W, y = R() * H * .8, r = 1 + R() * 3.4, a = .3 + R() * .6; if (y > clear) dot(c, x, y, r, `rgba(255,255,255,${a})`); }
        glow(c, 860, oy + 95, 210, 'rgba(255,245,205,.45)'); c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(870, oy + 80, 46, -1.9, 1.9); c.arc(848, oy + 80, 44, 1.42, -1.42, true); c.fill();
        for (let i = 0; i < 9; i++) flake(c, R() < .5 ? 20 + R() * 40 : 1020 + R() * 45, oy + 300 + R() * 900, 20 + R() * 20, 'rgba(225,238,255,.65)');
        hill(c, H, oy + 1180, 50, 170, 1, '#7b9cca'); hill(c, H, oy + 1330, 34, 140, 3, '#b9d0ec');
        [[20, 1420, 330], [96, 1500, 250], [1064, 1420, 340], [990, 1500, 240]].forEach(([x, y, h]) => pine(c, x, oy + y, h, '#1e4d49', 1));
        hill(c, H, oy + 1452, 14, 190, 2, '#eaf3ff'); this.capInk = '#1c2752';
      },
      top(c, oy) {
        pine(c, 190, oy + 220, 165, '#1f5a50', 1); pine(c, 286, oy + 214, 115, '#28695a', 1); house(c, 420, oy + 212, 1.05);
        pine(c, 560, oy + 214, 200, '#1f5a50', 1); [[546, 90, '#ffd15c'], [572, 122, '#ff7262'], [536, 150, '#ffd15c'], [586, 172, '#8fd3ff'], [556, 188, '#ff7262']].forEach(([x, y, k]) => dot(c, x, oy + y, 7, k));
        dot(c, 560, oy + 16, 13, '#ffd15c'); house(c, 720, oy + 210, .8); pine(c, 836, oy + 216, 130, '#28695a', 1); snowCap(c, oy);
      }
    },
    noeldo: {
      ten: 'Giáng sinh đỏ', sangSao: 1, cap: '#7a1418', p: { ink: '#8d1417', bar: '#8f1b1e', barInk: '#fff1cf' },
      draw(c, H, oy, clear = 0) { // clear: hình nền điện thoại, để trống nền phía trên cho đồng hồ
        sky(c, H, '#3d070c', '#7c1218', '#9e1f25', '#7c1218'); const R = rng(14);
        for (let i = 0; i < 140; i++) { const x = R() * W, y = R() * H * .85, r = .8 + R() * 2.6, a = .15 + R() * .5; if (y > clear) dot(c, x, y, r, `rgba(255,220,190,${a})`); }
        const sy = oy ? oy * .35 + 120 : 64, z = oy ? 1 : .55, sx = oy ? 540 : 790; // ngôi sao lớn chỉ có ở tờ lịch, hình nền thì nhường chỗ cho đồng hồ
        const spark = (x, y, r) => { glow(c, x, y, r * 3, 'rgba(255,215,130,.55)'); c.fillStyle = '#fff3cf'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? r * .18 : r; c.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k); } c.closePath(); c.fill(); };
        if (!clear) {
        c.save(); c.strokeStyle = 'rgba(255,205,120,.45)'; c.lineWidth = 5; c.shadowColor = 'rgba(255,200,110,.9)'; c.shadowBlur = 24;
        c.beginPath(); c.arc(540, sy + 470, oy ? 470 : 0, Math.PI * 1.07, Math.PI * 1.93); c.stroke(); c.restore();
        for (let i = 0; i < 40; i++) { const a = Math.PI * (1.07 + R() * .86); dot(c, 540 + Math.cos(a) * 470, sy + 470 + Math.sin(a) * 470, 1 + R() * 2.5, 'rgba(255,225,150,.8)'); }
        glow(c, sx, sy, 260 * z, 'rgba(255,200,110,.6)'); spark(sx, sy, 110 * z); spark(890, sy + 80, 26); spark(150, sy + 300, 16);
        } else { glow(c, 540, oy + 40, 320, 'rgba(255,190,110,.22)'); spark(905, oy + 70, 20); spark(170, oy + 110, 14); } // ánh sáng nhẹ ngay trên mái nhà, dưới đồng hồ
        for (let i = 0; i < 10; i++) { const x = i % 2 ? 1020 + R() * 50 : 15 + R() * 50; flake(c, x, oy + 120 + i * 130 + R() * 60, 18 + R() * 16, 'rgba(255,225,225,.55)'); }
        for (let i = 0; i < 14; i++) spark(R() * W, oy + 300 + R() * 1100, 6 + R() * 8);
        hill(c, H, oy + 1330, 30, 160, 2, '#c9d6e6');
        [[25, 1470, 360], [105, 1530, 250], [1055, 1460, 370], [975, 1530, 240]].forEach(([x, y, h], n) => {
          pine(c, x, oy + y, h, '#1d4a40', 1);
          for (let k = 0; k < 9; k++) { const t = .2 + k * .085, w = h * (.06 + t * .26); dot(c, x + Math.sin(k * 2.3 + n) * w, oy + y - h + t * h, 3.5, k % 2 ? '#ffd56a' : '#fff1b0'); }
        });
        hill(c, H, oy + 1448, 14, 190, 1, '#eef3fa'); hill(c, H, oy + 1500, 10, 230, 3, '#f8fbff');
      },
      top(c, oy, wall, L, R) { SCENES.noel.top(c, oy, wall, L, R); }
    },
    tet: {
      ten: 'Tết đào mai', cap: '#ffe7ae', p: { ink: '#8d1417', bar: '#a8181b', barInk: '#ffe6a6' },
      draw(c, H, oy) {
        sky(c, H, '#c21f22', '#a01519', '#6d0c12'); const R = rng(8);
        c.strokeStyle = 'rgba(255,205,110,.17)'; c.lineWidth = 3;
        for (let y = 0; y < H + 60; y += 60) for (let x = (y / 60 % 2) * 60; x < W + 60; x += 120) [56, 38, 20].forEach(r => { c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke(); });
        glow(c, 540, oy + 120, 460, 'rgba(255,205,100,.4)');
        for (let i = 0; i < 26; i++) flower(c, R() < .5 ? R() * 75 : W - R() * 75, oy + 380 + R() * 1000, 9 + R() * 9, i % 2 ? '#ffb7c5' : '#ffd84d', '#fff3c4', R() * 6);
        hill(c, H, oy + 1452, 16, 150, 0, '#570910');
      },
      top(c, oy, wall, L, R) {
        branch(c, L - 20, oy - 5, 1, .8, ['#ff9fb6', '#ffc3d1', '#ff86a3'], '#c22b4d', 3);
        branch(c, R + 20, oy - 5, -1, .8, ['#ffd12e', '#ffe163', '#ffc414'], '#b2600c', 9);
        if (wall) { garland(c, L, R, 30); [[330, .7], [450, .8], [630, .8], [750, .7]].forEach(([x, s]) => lantern(c, x, garlandY(x, L, R, 30), 14, s)); }
        else { lantern(c, 440, 0, 30, .85); lantern(c, 640, 0, 30, .85); }
      }
    },
    xuan: {
      ten: 'Vườn xuân', cap: '#24503a', p: { ink: '#1f5a3d', bar: '#2c7350', barInk: '#f6ffe6' },
      draw(c, H, oy) {
        sky(c, H, '#a9dcf3', '#dff3ee', '#fbe9d6'); glow(c, 830, oy + 100, 260, 'rgba(255,238,160,.95)'); dot(c, 830, oy + 100, 54, '#ffdf6e');
        cloud(c, 160, oy + 110, .9, '#fff'); cloud(c, 560, oy + 70, .6, 'rgba(255,255,255,.85)');
        hill(c, H, oy + 1080, 60, 190, 2, '#a9d59b'); hill(c, H, oy + 1230, 44, 150, 4, '#7fc07f'); hill(c, H, oy + 1420, 22, 210, 1, '#b9e39d');
        const R = rng(4);
        for (let i = 0; i < 36; i++) flower(c, R() < .5 ? R() * 80 : W - R() * 80, oy + 1080 + R() * 330, 13 + R() * 15, ['#fff', '#ffd24a', '#ff9db4'][i % 3], '#d98413', R() * 6);
      },
      top(c, oy, wall, L, R) { branch(c, L - 20, oy + 5, 1, .8, ['#ffb1c4', '#ffd3de', '#fff'], '#d14f73', 12); branch(c, R + 10, oy + 60, -1, .62, ['#ffb1c4', '#ffd3de'], '#d14f73', 21); }
    },
    he: {
      ten: 'Biển hè', cap: '#0d4a63', p: { ink: '#0b5472', bar: '#0c7396', barInk: '#f2fdff' },
      draw(c, H, oy) {
        sky(c, H, '#41b8e6', '#9fe0ef', '#fdf0c4'); glow(c, 220, oy + 100, 280, 'rgba(255,244,170,.95)'); dot(c, 220, oy + 100, 62, '#ffdf55');
        cloud(c, 720, oy + 90, .95, '#fff'); cloud(c, 440, oy + 60, .55, 'rgba(255,255,255,.85)');
        c.fillStyle = '#1f9fc4'; c.fillRect(0, oy + 700, W, H); hill(c, H, oy + 860, 14, 60, 0, '#2fb4d1'); hill(c, H, oy + 1040, 16, 70, 2, '#56cbd9');
        hill(c, H, oy + 1200, 18, 80, 1, '#a5e8e2'); hill(c, H, oy + 1250, 20, 90, 1, '#fff7dd'); hill(c, H, oy + 1275, 20, 90, 1, '#f8dd9f');
      },
      top(c, oy, wall, L, R) {
        [[L - 10, 420, 1], [R + 10, 420, -1]].forEach(([x, y, s]) => {
          c.save(); c.translate(x, oy + y); c.scale(s, 1); c.strokeStyle = '#8b5a33'; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(6, -120, 96, -250); c.stroke();
          c.translate(96, -250); [-2.9, -2.3, -1.6, -.8, -.2, .4].forEach((a, i) => { c.save(); c.rotate(a); c.fillStyle = i % 2 ? '#1f8a5b' : '#2da66c'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(80, -52, 178, 14); c.quadraticCurveTo(80, -8, 0, 0); c.fill(); c.restore(); });
          dot(c, -8, 14, 15, '#7a4a28'); dot(c, 16, 18, 15, '#8f5a33'); c.restore();
        });
      }
    },
    sen: {
      ten: 'Đầm sen', cap: '#fff0f5', p: { ink: '#2b5148', bar: '#326757', barInk: '#fff0f4' },
      draw(c, H, oy) {
        sky(c, H, '#f9cfd2', '#cfe4d8', '#3f8f80'); glow(c, 540, oy + 90, 380, 'rgba(255,255,240,.8)');
        c.fillStyle = 'rgba(48,120,108,.55)'; c.fillRect(0, oy + 760, W, H); c.fillStyle = '#25695e'; c.fillRect(0, oy + 1200, W, H);
        const R = rng(3); for (let i = 0; i < 26; i++) { const e = R() < .5; pad(c, e ? R() * 150 : W - R() * 150, oy + 820 + i * 26, 60 + R() * 55, i % 2 ? '#4fa07f' : '#3a8a6d'); }
        [[50, 930, .9], [1030, 1010, 1], [40, 1230, 1.1], [1036, 1290, 1.2]].forEach(([x, y, s]) => lotus(c, x, oy + y, s)); for (let i = 0; i < 7; i++) pad(c, 100 + i * 150, oy + 1556 - (i % 2) * 14, 80, '#37836a');
      },
      top(c, oy) { [[200, 80], [330, 60], [760, 60], [885, 80]].forEach(([x, w], i) => pad(c, x, oy + 232, w * 1.2, i % 2 ? '#3a8a6d' : '#4fa07f')); lotus(c, 215, oy + 228, 1.25); lotus(c, 345, oy + 232, .85, '#f7a9c3', '#ffe2ea'); lotus(c, 870, oy + 228, 1.25); lotus(c, 740, oy + 232, .85, '#f7a9c3', '#ffe2ea'); }
    },
    trungthu: {
      ten: 'Đêm Trung thu', cap: '#ffe3a3', p: { ink: '#3b2064', bar: '#43246f', barInk: '#ffe3a3' },
      draw(c, H, oy) {
        sky(c, H, '#1c1348', '#4a2a7d', '#8b4a8c'); const R = rng(6); for (let i = 0; i < 90; i++) dot(c, R() * W, R() * H * .8, 1 + R() * 3, 'rgba(255,240,200,.75)');
        glow(c, 540, oy + 130, 420, 'rgba(255,225,130,.65)'); dot(c, 540, oy + 130, 150, '#ffe58f'); [[490, 90, 24], [585, 70, 15], [600, 135, 20], [450, 130, 12]].forEach(([x, y, r]) => dot(c, x, oy + y, r, '#f8d36c'));
        cloud(c, 90, oy + 480, .5, 'rgba(255,220,240,.2)'); cloud(c, 980, oy + 700, .5, 'rgba(255,220,240,.2)');
        hill(c, H, oy + 1230, 40, 160, 0, '#5a2f78'); hill(c, H, oy + 1440, 18, 190, 2, '#33185a');
      },
      top(c, oy, wall, L, R) { if (wall) garland(c, L, R, 0); [[130, 60, 62], [300, 40, 40], [790, 40, 40], [950, 60, 62]].forEach(([x, y, r]) => { c.strokeStyle = '#ffdf8e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, wall ? garlandY(x, L, R, 0) : 0); c.lineTo(x, oy + y + 20); c.stroke(); starLantern(c, x, oy + y + 40 + r * .6, r); }); cloud(c, 330, oy + 224, .55, '#f7d9ea'); cloud(c, 650, oy + 226, .55, '#fff0f8'); }
    },
    thu: {
      ten: 'Ruộng bậc thang', cap: '#4b2f0c', p: { ink: '#7a3f0d', bar: '#99510f', barInk: '#fff4d2' },
      draw(c, H, oy) {
        sky(c, H, '#f7b267', '#fbd59b', '#fff0c9'); glow(c, 760, oy + 120, 300, 'rgba(255,250,210,.95)'); dot(c, 760, oy + 120, 62, '#fff2b4');
        hill(c, H, oy + 230, 90, 130, 1, '#c98a72'); hill(c, H, oy + 330, 70, 150, 3, '#a86d56');
        ['#8f9d3d', '#b9ac3c', '#d9b83e', '#e8c64d', '#d3a92f', '#edcf62', '#dfb63b', '#f1d976'].forEach((k, i) => { hill(c, H, oy + 500 + i * 128, 38, 150 - i * 6, i * .9, '#6f7d2c'); hill(c, H, oy + 514 + i * 128, 38, 150 - i * 6, i * .9, k); });
      },
      top(c, oy, wall, L, R) { const rnd = rng(10); [[L - 6, 1], [R + 6, -1]].forEach(([x, s]) => { c.strokeStyle = '#6d3b1d'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, oy + 60); c.quadraticCurveTo(x + s * 150, oy + 60, x + s * 330, oy + 150); c.stroke(); for (let i = 0; i < 24; i++) { const t = rnd(); c.save(); c.translate(x + s * t * 340, oy + 55 + t * t * 95 + (rnd() - .5) * 90); c.rotate(rnd() * 6); c.fillStyle = ['#d9480f', '#e8590c', '#f59f00', '#c92a2a'][i % 4]; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(24, 0, 0, 30); c.quadraticCurveTo(-24, 0, 0, -30); c.fill(); c.restore(); } }); }
    },
    dongson: {
      ten: 'Đỏ truyền thống', cap: '#ffdf9a', p: { ink: '#7f1d1d', bar: '#7f1d1d', barInk: '#ffe3a0' },
      draw(c, H, oy) {
        sky(c, H, '#99231f', '#6b1514', '#430b0c'); c.save(); c.translate(540, oy + 330); c.strokeStyle = 'rgba(255,205,115,.36)';
        [90, 150, 170, 250, 270, 360, 385, 480, 505, 610, 640].forEach((r, i) => { c.lineWidth = i % 2 ? 6 : 3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); });
        c.fillStyle = 'rgba(255,205,115,.36)'; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); poly(c, c.fillStyle, [-13, -34], [0, -88], [13, -34]); }
        [[210, 28, 14], [315, 40, 18], [432, 52, 22], [557, 60, 26]].forEach(([r, n, s]) => { for (let i = 0; i < n; i++) { c.rotate(TAU / n); poly(c, 'rgba(255,205,115,.3)', [-s, -r + s], [0, -r - s * 1.3], [s, -r + s]); } });
        c.restore();
      },
      top() {}
    }
  };

  const DUONG = { '1-1': 'Chúc mừng năm mới', '14-2': 'Lễ Tình nhân ngọt ngào', '27-2': 'Mừng ngày Thầy thuốc Việt Nam', '8-3': 'Mừng Quốc tế Phụ nữ', '30-4': 'Mừng ngày Thống nhất đất nước', '1-5': 'Mừng Quốc tế Lao động', '1-6': 'Mừng Quốc tế Thiếu nhi', '2-9': 'Mừng Quốc khánh', '20-10': 'Mừng ngày Phụ nữ Việt Nam', '20-11': 'Tri ân thầy cô', '24-12': 'Giáng sinh an lành', '25-12': 'Giáng sinh an lành', '31-12': 'Tạm biệt năm cũ' };
  const AM = { '1-1': 'Mùng Một Tết, vạn sự như ý', '2-1': 'Mùng Hai Tết, an khang thịnh vượng', '3-1': 'Mùng Ba Tết, tấn tài tấn lộc', '15-1': 'Rằm tháng Giêng', '10-3': 'Giỗ Tổ Hùng Vương', '15-4': 'Đại lễ Phật Đản', '5-5': 'Tết Đoan Ngọ', '15-7': 'Vu Lan báo hiếu', '15-8': 'Tết Trung thu đoàn viên', '23-12': 'Tiễn ông Công ông Táo' };
  const TUC_NGU = ['Có công mài sắt, có ngày nên kim.', 'Ăn quả nhớ kẻ trồng cây.', 'Lá lành đùm lá rách.', 'Uống nước nhớ nguồn.', 'Một nghề cho chín còn hơn chín nghề.', 'Tốt gỗ hơn tốt nước sơn.', 'Đi một ngày đàng, học một sàng khôn.', 'Chị ngã, em nâng.', 'Kiến tha lâu cũng đầy tổ.', 'Lời nói chẳng mất tiền mua.', 'Gần mực thì đen, gần đèn thì sáng.', 'Thương người như thể thương thân.', 'Nước chảy đá mòn.', 'Ở hiền gặp lành.', 'Chớ thấy sóng cả mà ngã tay chèo.', 'Đói cho sạch, rách cho thơm.', 'Học thầy không tày học bạn.', 'Muốn sang thì bắc cầu kiều.', 'Tấc đất, tấc vàng.', 'Thuận vợ thuận chồng, tát biển Đông cũng cạn.', 'Một cây làm chẳng nên non.', 'Người ta là hoa đất.', 'Cái nết đánh chết cái đẹp.'];
  function holiday(i) { return (!i.lunar.leap && AM[i.lunar.d + '-' + i.lunar.m]) || DUONG[i.d + '-' + i.m] || ''; }
  const caption = i => holiday(i) || TUC_NGU[i.jd % TUC_NGU.length];
  function autoScene(i) {
    const l = i.lunar;
    if ((l.m === 12 && l.d >= 15) || (l.m === 1 && l.d <= 15)) return 'tet';
    if (l.m === 8 && l.d <= 20) return 'trungthu';
    return ['dongson', 'xuan', 'xuan', 'xuan', 'he', 'sen', 'he', 'he', 'thu', 'thu', 'dongson', 'noeldo'][i.m - 1];
  }

  function text(c, s, x, y, font, col, o = {}) {
    c.font = font; c.fillStyle = col; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) c.letterSpacing = (o.ls || 0) + 'px';
    if (o.max) { let w = c.measureText(s).width; if (w > o.max) c.font = font.replace(/(\d+)px/, (_, n) => Math.floor(n * o.max / w) + 'px'); }
    c.fillText(s, x, y); const w = c.measureText(s).width; if ('letterSpacing' in c) c.letterSpacing = '0px'; return w;
  }

  function drawCard(c, i, p, oy) {
    const Y = v => oy + v, sub = '#87603f', gold = '#d9a85b';
    c.save(); c.shadowColor = 'rgba(20,8,0,.38)'; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = '#fff8e9'; rr(c, 88, Y(236), 904, 1196, 36); c.fill(); c.restore();
    c.save(); rr(c, 88, Y(236), 904, 1196, 36); c.clip();
    c.fillStyle = p.bar; c.fillRect(88, Y(236), 904, 112); c.fillStyle = '#fbe7c1'; c.fillRect(88, Y(1346), 904, 90); c.restore();
    c.strokeStyle = gold; c.lineWidth = 6; rr(c, 88, Y(236), 904, 1196, 36); c.stroke();
    c.lineWidth = 2.5; c.strokeRect(112, Y(368), 856, 960);
    [160, 920].forEach(x => dot(c, x, Y(292), 13, 'rgba(0,0,0,.45)'));
    text(c, `THÁNG ${i.m} · NĂM ${i.y}`, 540, Y(308), `700 44px ${SANS}`, p.barInk, { ls: 5 });
    const red = i.cn || i.lunar.d === 1 || i.lunar.d === 15 || holiday(i);
    text(c, String(i.d), 540, Y(598), `800 272px ${SERIF}`, red ? '#b3171c' : p.ink);
    text(c, i.thu, 540, Y(702), `700 60px ${SANS}`, red ? '#b3171c' : p.ink);
    c.strokeStyle = gold; c.lineWidth = 2.5; c.beginPath(); c.moveTo(158, Y(742)); c.lineTo(922, Y(742)); c.moveTo(452, Y(780)); c.lineTo(452, Y(974)); c.stroke();
    text(c, 'Âm lịch', 300, Y(800), `500 36px ${SANS}`, sub);
    text(c, String(i.lunar.d), 300, Y(908), `800 118px ${SERIF}`, p.ink);
    text(c, 'tháng ' + i.thangTen, 300, Y(968), `700 38px ${SANS}`, p.ink, { max: 268 });
    [['Ngày', i.ngay], ['Tháng', i.thang], ['Năm', i.nam]].forEach(([a, b], k) => text(c, a + ' ' + b, 500, Y(822 + k * 66), `500 45px ${SANS}`, '#33231a', { align: 'left', max: 440 }));
    const a = (i.hoangDao ? 'Hoàng đạo · ' : 'Hắc đạo · ') + i.than, b = 'Trực ' + i.truc;
    c.font = `700 37px ${SANS}`; const wa = c.measureText(a).width + 52, wb = c.measureText(b).width + 52, x0 = 540 - (wa + wb + 18) / 2;
    c.fillStyle = i.hoangDao ? '#fbdc93' : '#e3dbd2'; rr(c, x0, Y(1004), wa, 62, 31); c.fill(); c.fillStyle = '#f1e6d6'; rr(c, x0 + wa + 18, Y(1004), wb, 62, 31); c.fill();
    text(c, a, x0 + wa / 2, Y(1048), `700 37px ${SANS}`, '#33231a'); text(c, b, x0 + wa + 18 + wb / 2, Y(1048), `700 37px ${SANS}`, '#33231a');
    text(c, 'Xung tuổi ' + i.xung, 540, Y(1112), `500 36px ${SANS}`, sub);
    text(c, 'Giờ hoàng đạo', 540, Y(1176), `700 38px ${SANS}`, p.ink, { ls: 1 });
    i.gio.forEach((g, k) => {
      const x = 134 + k * 137; c.fillStyle = '#fff1d2'; c.strokeStyle = '#e6c288'; c.lineWidth = 2.5; rr(c, x, Y(1200), 127, 106, 18); c.fill(); c.stroke();
      text(c, g.ten, x + 63.5, Y(1249), `700 39px ${SANS}`, p.ink); text(c, g.tu, x + 63.5, Y(1288), `500 29px ${SANS}`, sub);
    });
    text(c, root.Lunar.countdown(i), 540, Y(1404), `700 40px ${SANS}`, p.ink, { max: 850 });
  }

  // Kích thước màn hình iPhone, tính bằng pixel
  const DEVICES = [
    ['Chung cho iPhone tai thỏ, Dynamic Island (19,5:9)', 1200, 2600], // vừa mọi iPhone từ X trở đi, iOS tự co giãn
    ['iPhone 14 Pro, 15, 15 Pro, 16', 1179, 2556], ['iPhone 16 Pro, 17, 17 Pro', 1206, 2622], ['iPhone 16 Pro Max, 17 Pro Max', 1320, 2868],
    ['iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus', 1290, 2796], ['iPhone Air', 1260, 2736], ['iPhone 12, 13, 14, 16e', 1170, 2532],
    ['iPhone 12, 13 Pro Max, 14 Plus', 1284, 2778], ['iPhone 12, 13 mini', 1080, 2340], ['iPhone X, XS, 11 Pro', 1125, 2436],
    ['iPhone XR, 11', 828, 1792], ['iPhone XS Max, 11 Pro Max', 1242, 2688], ['iPhone SE 2, SE 3, 8', 750, 1334]
  ];
  // Phần chiều cao để trống phía trên, và vị trí đáy thẻ (dưới đó là nút đèn pin, camera)
  const TOP = { clock: .255, widget: .35 }, BOTTOM = .855;
  function layout(wall) {
    if (!wall) return { px: W, H: 1556, oy: 0, k: 1 };
    const H = W * wall.h / wall.w, k = Math.min(1, (BOTTOM - TOP[wall.top]) * H / 1424);
    return { px: wall.w, H, k, oy: BOTTOM * H - 1432 * k };
  }
  // Vẽ ảnh hoàn chỉnh (chưa có sticker). wall: null hoặc {w, h, top}; img: ảnh nền riêng nếu có.
  const LAYOUTS = { bloc: { ten: 'Tờ lịch bloc', draw: (c, i, s) => drawCard(c, i, s.p, 0) } }; // các kiểu khác ở mau.js
  // kieu: mã kiểu lịch; more: {marks: ngày đặc biệt của người dùng}
  function render(canvas, info, id, wall, img, kieu, more) {
    const lay = LAYOUTS[kieu] || LAYOUTS.bloc;
    const g = layout(wall), { H, k, oy } = g, bg = oy + 1432 * k - 1432; // cảnh nền khớp theo đáy thẻ
    canvas.width = g.px; canvas.height = wall ? wall.h : 1556;
    const c = canvas.getContext('2d'); let s = SCENES[id]; c.scale(g.px / W, g.px / W);
    if (img) {
      const z = Math.max(W / img.width, H / img.height); c.drawImage(img, (W - img.width * z) / 2, (H - img.height * z) / 2, img.width * z, img.height * z);
      const f = c.createLinearGradient(0, bg + 1400, 0, bg + 1556); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = f; c.fillRect(0, bg + 1400, W, H);
      s = { p: SCENES.dongson.p, cap: '#fff', fg: '#fff', top() {}, draw: x => { const z = Math.max(W / img.width, 1556 / img.height); x.drawImage(img, (W - img.width * z) / 2, 0, img.width * z, img.height * z); } };
    } else { s = s || SCENES.dongson; s.draw(c, H, bg, wall ? TOP[wall.top] * H + 24 : 0); }
    const pic = s; if (lay.giay) { s = SCENES.giay; s.draw(c, H, bg); } // kiểu tranh: tranh nằm trong khung, nền là giấy
    if (wall && !s.sang && !s.sangSao) { // làm dịu phần trên để đồng hồ màu trắng dễ đọc
      const f = c.createLinearGradient(0, 0, 0, H * .36); f.addColorStop(0, s.p.bar + 'b0'); f.addColorStop(.6, s.p.bar + '70'); f.addColorStop(1, s.p.bar + '00'); c.fillStyle = f; c.fillRect(0, 0, W, H * .36);
    }
    c.save(); c.translate(540 - 540 * k, oy); c.scale(k, k);
    lay.draw(c, info, pic, more || {}); if (!lay.giay) s.top(c, 0, !!wall, 540 - 540 / k, 540 + 540 / k);
    const cap = caption(info), cs = holiday(info) ? cap : `“${cap}”`, ci = s.capInk || s.cap;
    if (lay.khongCau) { /* kiểu lịch không có câu */ } else if (!wall) text(c, cs, 540, 1512, `italic 600 45px ${SERIF}`, ci, { max: 860 });
    else { // hình nền: câu hẹp vào giữa, tối đa 2 dòng, cao hơn chút để không lẫn với nút đèn pin, camera
      const f = `italic 600 42px ${SERIF}`, MAX = 520; c.font = f;
      if (c.measureText(cs).width <= MAX) text(c, cs, 540, 1512, f, ci, { max: MAX });
      else { const w = cs.split(' '); let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const a = c.measureText(w.slice(0, i).join(' ')).width, b = c.measureText(w.slice(i).join(' ')).width, m = Math.max(a, b); if (m < d) { d = m; best = i; } }
        text(c, w.slice(0, best).join(' '), 540, 1494, f, ci, { max: MAX }); text(c, w.slice(best).join(' '), 540, 1540, f, ci, { max: MAX }); }
    }
    c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); g.sang = !!s.sang; return g; // trả lại hệ toạ độ gốc để sticker vẽ sau không bị phóng thêm lần nữa
  }
  function thumb(canvas, id) { // xem trước nền
    const big = document.createElement('canvas'); big.width = W; big.height = 1556; const c = big.getContext('2d'), s = SCENES[id];
    s.draw(c, 1556, 0); c.fillStyle = '#fff8e9'; rr(c, 88, 236, 904, 1196, 36); c.fill(); c.fillStyle = s.p.bar; rr(c, 88, 236, 904, 112, [36, 36, 0, 0]); c.fill(); s.top(c, 0, false, 0, W);
    canvas.width = 180; canvas.height = 150; canvas.getContext('2d').drawImage(big, 0, 0, W, 900, 0, 0, 180, 150);
  }
  root.Scenes = { LAYOUTS, H: { rng, sky, dot, glow, hill, poly, rr, pine, cloud, lantern, flower, text, holiday, caption }, SCENES, DEVICES, TOP, render, thumb, autoScene, holiday, W, SANS, SERIF };
})(this);
