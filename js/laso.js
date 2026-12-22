/* Giao diện lập lá số tử vi: biểu mẫu, bảng 12 cung, xem từng cung, tải ảnh PNG. */
{
  const $ = id => document.getElementById(id), { two } = Lunar, KEY = 'lich-viet-sticker:laso';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const COL = { tho: '#b45f06', hoa: '#c21a1f', moc: '#157a3e', kim: '#5d6b80', thuy: '#1d2433' };
  const SAO = {
    'Tử Vi': 'điềm đạm, có uy, thích đứng đầu và gánh trách nhiệm', 'Thiên Cơ': 'nhanh trí, khéo tính toán, hay suy nghĩ và ưa thay đổi', 'Thái Dương': 'hào sảng, thẳng thắn, muốn được ghi nhận', 'Vũ Khúc': 'cứng cỏi, thực tế, giỏi quản tiền và làm việc dứt khoát',
    'Thiên Đồng': 'hiền hoà, dễ gần, thích thoải mái và hay đổi ý', 'Liêm Trinh': 'nguyên tắc, nóng tính, làm việc có kỷ luật', 'Thiên Phủ': 'chắc chắn, biết giữ của, rộng lượng và thận trọng', 'Thái Âm': 'tinh tế, giàu cảm xúc, chăm lo gia đình và tích luỹ',
    'Tham Lang': 'ham trải nghiệm, khéo giao tiếp, nhiều mong muốn', 'Cự Môn': 'giỏi nói và phân tích, hay nghi ngờ, dễ vướng thị phi', 'Thiên Tướng': 'đàng hoàng, thích giúp người, coi trọng hình thức', 'Thiên Lương': 'nhân hậu, chín chắn, hợp vai trò che chở và chỉ dẫn', 'Thất Sát': 'quyết liệt, độc lập, dám làm và dám chịu', 'Phá Quân': 'thích phá cũ làm mới, gan dạ, đời nhiều bước ngoặt'
  };
  const Y = { 'Mệnh': 'tính cách và khí chất', 'Phụ Mẫu': 'cha mẹ, bề trên', 'Phúc Đức': 'phúc phần dòng họ, đời sống tinh thần', 'Điền Trạch': 'nhà cửa, đất đai', 'Quan Lộc': 'công việc, sự nghiệp', 'Nô Bộc': 'bạn bè, cộng sự', 'Thiên Di': 'đi xa, quan hệ bên ngoài', 'Tật Ách': 'những điều cần giữ gìn', 'Tài Bạch': 'cách kiếm và dùng tiền', 'Tử Tức': 'con cái', 'Phu Thê': 'hôn nhân, người bạn đời', 'Huynh Đệ': 'anh chị em' };
  const GRID = [5, 6, 7, 8, 4, 9, 3, 10, 2, 1, 0, 11]; // thứ tự ô trên bảng 4x4, bỏ phần giữa
  const spot = p => ({ 5: [1, 1], 6: [2, 1], 7: [3, 1], 8: [4, 1], 4: [1, 2], 9: [4, 2], 3: [1, 3], 10: [4, 3], 2: [1, 4], 1: [2, 4], 0: [3, 4], 11: [4, 4] })[p];
  let saved = [], cur = null, chart = null, sel = 0;
  try { saved = (JSON.parse(localStorage.getItem(KEY)) || []).filter(o => o && Number.isInteger(o.d) && Number.isInteger(o.m) && Number.isInteger(o.y) && o.gio >= 0 && o.gio < 12).slice(0, 20); } catch (e) { /* chưa có */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* bỏ qua */ } };
  const say = t => $('lsMsg').textContent = t;

  TuVi.CHI.forEach((c, i) => $('lsH').append(new Option(`Giờ ${c} (${two((i * 2 + 23) % 24)}:00–${two((i * 2 + 1) % 24)}:00)`, i)));
  $('lsCal').onchange = () => { $('lsLeapBox').hidden = $('lsCal').value !== '1'; };
  $('lsOpen').onclick = () => { drawSaved(); $('laso').showModal(); };
  $('lsClose').onclick = () => $('laso').close();

  function drawSaved() {
    const box = $('lsSaved'); box.textContent = ''; box.hidden = !saved.length;
    saved.forEach(o => { const w = el('span', 'chip'), a = el('button', '', o.name || `${o.d}/${o.m}/${o.y}`), x = el('button', '', '×'); a.onclick = () => { fill(o); show(o); }; x.setAttribute('aria-label', 'Xoá lá số ' + a.textContent); x.onclick = () => { saved = saved.filter(q => q !== o); keep(); drawSaved(); }; w.append(a, x); box.append(w); });
  }
  function fill(o) { $('lsName').value = o.name; $('lsSex').value = o.nam ? '1' : '0'; $('lsCal').value = o.lunar ? '1' : '0'; $('lsD').value = o.d; $('lsM').value = o.m; $('lsY').value = o.y; $('lsLeap').checked = o.leap; $('lsH').value = o.gio; $('lsCal').onchange(); }
  $('lsForm').onsubmit = e => {
    e.preventDefault();
    const o = { name: $('lsName').value.trim(), nam: $('lsSex').value === '1', lunar: $('lsCal').value === '1', d: +$('lsD').value, m: +$('lsM').value, y: +$('lsY').value, gio: +$('lsH').value, leap: $('lsCal').value === '1' && $('lsLeap').checked };
    if (!TuVi.lapLaSo(o)) return say(`Ngày ${o.d}/${o.m}${o.leap ? ' nhuận' : ''}/${o.y} ${o.lunar ? 'âm' : 'dương'} lịch không tồn tại. Hãy kiểm tra lại.`);
    const id = x => [x.name, x.nam, x.lunar, x.d, x.m, x.y, x.gio, x.leap].join('|'); saved = [o, ...saved.filter(x => id(x) !== id(o))].slice(0, 20); keep(); drawSaved(); show(o);
  };
  function show(o) {
    cur = o; const y = new Date().getFullYear(), s = $('lsYear'); s.textContent = ''; const sy = TuVi.lapLaSo(o).tt['Âm lịch'].match(/\/(\d{4})/)[1];
    for (let k = Math.max(y + 10, +sy); k >= +sy; k--) s.append(new Option(k === y ? k + ' (năm nay)' : k, k));
    s.value = Math.max(y, +sy); say(''); $('lsOut').hidden = false; build(true); $('lsOut').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  $('lsYear').onchange = () => build(false);
  function build(reset) { chart = TuVi.lapLaSo(cur, +$('lsYear').value); if (reset) sel = chart.menh; draw(); }

  function draw() {
    const box = $('lsChart'), tam = [sel, (sel + 4) % 12, (sel + 8) % 12, (sel + 6) % 12]; box.textContent = '';
    GRID.forEach(p => {
      const x = chart.P[p], b = el('button', 'cung' + (p === sel ? ' sel' : tam.includes(p) ? ' tam' : '')), [cx, cy] = spot(p); b.style.gridArea = `${cy}/${cx}`; b.setAttribute('aria-pressed', p === sel);
      const h = el('span', 'h'); h.append(el('small', '', x.can + ' ' + x.chi), el('b', p === chart.menh ? 'menh' : '', x.ten + (x.than ? ' · Thân' : '')), el('small', x.dangDi ? 'di' : '', x.daiVan)); b.append(h);
      const c = el('span', 'c'); if (!x.chinh.length) c.append(el('i', '', 'Vô chính diệu')); x.chinh.forEach(s => { const t = el('strong', '', s.t); t.style.color = COL[s.hanh]; t.append(el('small', '', ` (${s.sang})`)); c.append(t); }); b.append(c);
      const f = el('span', 'f'), l = el('span'), r = el('span'); x.phu.forEach(s => { const t = el(s.dam ? 'b' : 'span', s.hung ? 'hung' : 'cat', s.t); (s.hung ? r : l).append(t); }); x.luu.forEach(s => r.append(el('i', '', s))); f.append(l, r); b.append(f);
      const k = el('span', 'k'); k.append(el('small', '', x.vong), el('em', '', [x.tuan && 'Tuần', x.triet && 'Triệt'].filter(Boolean).join(' · ')), el('small', '', 'TV ' + x.tieuVan)); b.append(k);
      b.onclick = () => { sel = p; draw(); document.querySelector('#lsChart .sel').focus({ preventScroll: true }); }; box.append(b);
    });
    const mid = el('div', 'mid'); mid.append(el('h3', '', 'Lá số Tử Vi')); const dl = el('dl'); Object.entries(chart.tt).forEach(([k, v]) => dl.append(el('dt', '', k), el('dd', '', v))); mid.append(dl); box.append(mid); detail(tam);
  }
  const list = a => a.map(s => `${s.t} (${TuVi.SANG_TEN[s.sang]})`).join(', ');
  function detail(tam) {
    const x = chart.P[sel], d = $('lsInfo'), doi = chart.P[(sel + 6) % 12]; d.textContent = '';
    const p = (b, t) => { const e = el('p'); if (b) e.append(el('b', '', b + ' ')); e.append(t); d.append(e); };
    d.append(el('h3', '', `Cung ${x.ten} tại ${x.chi}${x.than ? ', cũng là nơi an Thân' : ''}`)); p('', `Cung này nói về ${Y[x.ten]}.`);
    if (x.chinh.length) x.chinh.forEach(s => p(`${s.t} (${TuVi.SANG_TEN[s.sang]}):`, SAO[s.t] + '.' + (s.sang === 'H' ? ' Sao hãm nên nét này kém thuận, dễ lộ mặt trái.' : 'MV'.includes(s.sang) ? ' Sao sáng nên nét này rõ và thuận.' : '')));
    else p('Vô chính diệu:', `không có chính tinh, xem thêm sao cung đối ${doi.ten}: ${list(doi.chinh) || 'cũng không có chính tinh'}.`);
    if (x.tuan || x.triet) p((x.tuan && x.triet ? 'Tuần và Triệt' : x.tuan ? 'Tuần' : 'Triệt') + ':', 'làm nhẹ ảnh hưởng của các sao trong cung, cả tốt lẫn xấu.');
    const cat = x.phu.filter(s => !s.hung).map(s => s.t), hung = x.phu.filter(s => s.hung).map(s => s.t); if (cat.length) p('Sao tốt, trung tính:', cat.join(', ') + '.'); if (hung.length) p('Sao cần lưu ý:', hung.join(', ') + '.'); if (x.luu.length) p(`Sao lưu năm ${$('lsYear').value}:`, x.luu.map(s => s.slice(2)).join(', ') + '.');
    p('Tam phương tứ chính:', tam.slice(1).map(q => `${chart.P[q].ten} (${chart.P[q].chinh.map(s => s.t).join(', ') || 'vô chính diệu'})`).join('; ') + '.');
    if (sel === chart.menh) p('Mệnh chủ, Thân chủ:', `${chart.tt['Mệnh chủ']}, ${chart.tt['Thân chủ']}.`);
    p('Đại vận:', `cung này ứng với ${x.daiVan}–${x.daiVan + 9} tuổi âm${x.dangDi ? ', là đại vận đang đi trong năm đang xem' : ''}.`);
  }

  function picture() { // vẽ lại lá số thành ảnh 1600 x 2080
    const c = document.createElement('canvas'), W = 1600, CW = 392, CH = 500, X0 = 16, Y0 = 40; c.width = W; c.height = 2080; const g = c.getContext('2d'), F = '"Google Sans", system-ui, sans-serif';
    const t = (s, x, y, f, col, al = 'left') => { g.font = f + ' ' + F; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); };
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, 2080);
    chart.P.forEach(x => {
      const [cx, cy] = spot(x.p), l = X0 + (cx - 1) * CW, u = Y0 + (cy - 1) * CH, r = l + CW, m = l + CW / 2; if (x.p === chart.menh) { g.fillStyle = '#fff0c4'; g.fillRect(l, u, CW, CH); } g.strokeStyle = '#4a2a1c'; g.lineWidth = 3; g.strokeRect(l, u, CW, CH);
      t(x.can + ' ' + x.chi, l + 12, u + 30, '500 19px', '#6d5a4d'); t((x.ten + (x.than ? ' · THÂN' : '')).toUpperCase(), m, u + 31, x.than ? '700 17px' : '700 21px', x.p === chart.menh ? '#b3171c' : '#2b1a14', 'center'); t(String(x.daiVan), r - 12, u + 30, x.dangDi ? '700 21px' : '500 19px', x.dangDi ? '#b3171c' : '#6d5a4d', 'right');
      if (!x.chinh.length) t('Vô chính diệu', m, u + 72, '500 21px', '#6d5a4d', 'center'); x.chinh.forEach((s, i) => t(`${s.t.toUpperCase()} (${s.sang})`, m, u + 70 + i * 32, '700 26px', COL[s.hanh], 'center'));
      const y = u + 144, A = x.phu.filter(s => !s.hung), B = [...x.phu.filter(s => s.hung), ...x.luu.map(s => ({ t: s, l: 1 }))], sz = Math.min(26, 306 / Math.max(A.length, B.length, 1));
      A.forEach((s, i) => t(s.t, l + 14, y + i * sz, s.dam ? '700 20px' : '500 20px', s.dam ? '#157a3e' : '#2b1a14')); B.forEach((s, i) => t(s.t, r - 14, y + i * sz, s.dam ? '700 20px' : '500 20px', s.l ? '#c2560a' : s.dam ? '#c21a1f' : '#6d5a4d', 'right'));
      t(x.vong, l + 12, u + CH - 14, '500 19px', '#6d5a4d'); t('TV ' + x.tieuVan, r - 12, u + CH - 14, '500 19px', '#6d5a4d', 'right'); const k = [x.tuan && 'TUẦN', x.triet && 'TRIỆT'].filter(Boolean).join(' · '); if (k) t(k, m, u + CH - 14, '700 20px', '#2b1a14', 'center');
    });
    t('Lá số Tử Vi', W / 2, 660, '700 58px', '#7f1d1d', 'center'); Object.entries(chart.tt).forEach(([k, v], i) => { t(k, 480, 750 + i * 62, '500 27px', '#6d5a4d'); let f = 28; g.font = `700 ${f}px ${F}`; while (g.measureText(v).width > 470 && f > 14) g.font = `700 ${--f}px ${F}`; t(v, 670, 750 + i * 62, `700 ${f}px`, '#2b1a14'); });
    return c;
  }
  $('lsSave').onclick = () => picture().toBlob(async b => { const ok = b && await window.LichApp.saveFile('la-so-tu-vi.png', b); say(ok ? 'Đã lưu ảnh lá số.' : 'Chưa lưu được ảnh, hãy thử lại.'); }, 'image/png');
}
