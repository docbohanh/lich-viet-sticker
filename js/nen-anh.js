/* Thu nhỏ và nén ảnh người dùng tải lên (sticker, ảnh nền) để nhẹ mà vẫn nét trên điện thoại.
   - Sticker: cạnh dài tối đa 720 px. Sticker to nhất trên tờ lịch rộng khoảng nửa màn hình (~600 px trên iPhone),
     nên 720 px vẫn nét. Cắt bỏ viền trong suốt thừa. Có nền trong suốt thì giữ (WebP, không được thì PNG).
   - Ảnh nền: cạnh dài tối đa 2400 px, JPEG/WebP.
   Mỗi ảnh được nén dần (giảm chất lượng, rồi giảm cỡ) cho tới khi dưới ngưỡng dung lượng. */
(function (g) {
  const KIEU = {
    sticker: { max: 720, min: 360, nguong: 180e3 },
    nen: { max: 2400, min: 1200, nguong: 520e3 }
  };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const coWebp = (() => { try { return canvas(1, 1).toDataURL('image/webp').startsWith('data:image/webp'); } catch (e) { return false; } })();
  const byte = url => Math.round((url.length - url.indexOf(',') - 1) * 3 / 4); // dung lượng thật của data URL

  async function giaiMa(nguon) { // tệp, Blob hoặc data URL thành ảnh vẽ được (xoay đúng theo EXIF)
    if (typeof nguon !== 'string' && g.createImageBitmap) { try { return await createImageBitmap(nguon, { imageOrientation: 'from-image' }); } catch (e) { /* thử cách khác */ } }
    const url = typeof nguon === 'string' ? nguon : URL.createObjectURL(nguon);
    try { return await new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = url; }); }
    finally { if (typeof nguon !== 'string') URL.revokeObjectURL(url); }
  }
  // Thu nhỏ vùng [sx, sy, sw, sh] của ảnh về W×H, từng nửa một để ảnh lớn không bị răng cưa.
  // Bước đầu vẽ tối đa 4 lần cỡ đích, nên ảnh 48 MP cũng không vượt giới hạn canvas của Safari.
  function thuNho(src, sx, sy, sw, sh, W, H) {
    const z = Math.min(1, (W * 4) / sw); let c = canvas(sw * z, sh * z), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    while (c.width / 2 >= W * 1.05) { const d = canvas(c.width / 2, c.height / 2), y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, d.width, d.height); c = d; }
    if (c.width === Math.round(W) && c.height === Math.round(H)) return c;
    const d = canvas(W, H), y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, W, H); return d;
  }
  // Có điểm ảnh trong suốt không, và khung bao phần không trong suốt
  function soiTrongSuot(c) {
    const s = Math.min(1, 256 / Math.max(c.width, c.height)), m = canvas(c.width * s, c.height * s), x = m.getContext('2d'); x.drawImage(c, 0, 0, m.width, m.height);
    const d = x.getImageData(0, 0, m.width, m.height).data; let trong = false, x0 = m.width, y0 = m.height, x1 = -1, y1 = -1;
    for (let y = 0; y < m.height; y++) for (let i = 0; i < m.width; i++) { const a = d[(y * m.width + i) * 4 + 3]; if (a < 250) trong = true; if (a > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < 0) return { trong, khung: null };
    const p = 2; return { trong, khung: [Math.max(0, (x0 - p) / s), Math.max(0, (y0 - p) / s), Math.min(c.width, (x1 + 1 + p) / s), Math.min(c.height, (y1 + 1 + p) / s)] };
  }
  function maHoa(c, trong, q) {
    if (coWebp) return c.toDataURL('image/webp', q);
    return trong ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', q);
  }
  // nguon: File/Blob/data URL; kieu: 'sticker' | 'nen'. Trả về data URL đã nén.
  async function nen(nguon, kieu = 'sticker') {
    const k = KIEU[kieu] || KIEU.sticker, im = await giaiMa(nguon);
    let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) throw new Error('ảnh rỗng');
    // Soi trên bản nhỏ: có trong suốt không, phần chủ thể nằm đâu (sticker thì cắt bỏ viền trong suốt thừa)
    let trong = false, kh = [0, 0, w, h];
    if (kieu === 'sticker') {
      const z0 = Math.min(1, 512 / Math.max(w, h)), s0 = soiTrongSuot(thuNho(im, 0, 0, w, h, w * z0, h * z0)); trong = s0.trong;
      if (s0.khung) kh = s0.khung.map(v => v / z0);
    }
    // Cắt từ ảnh gốc rồi thu về cạnh dài tối đa 1,5 lần ngưỡng, để chủ thể sau cắt vẫn đủ lớn
    const cw = Math.min(w, kh[2]) - kh[0], ch = Math.min(h, kh[3]) - kh[1], z = Math.min(1, (k.max * 1.5) / Math.max(cw, ch));
    let c = thuNho(im, kh[0], kh[1], cw, ch, cw * z, ch * z);
    if (im.close) im.close();
    let lon = Math.min(k.max, Math.max(c.width, c.height)), ra = '';
    for (;;) {
      const t = lon / Math.max(c.width, c.height), d = t < 1 ? thuNho(c, 0, 0, c.width, c.height, c.width * t, c.height * t) : c;
      for (const q of [.9, .84, .76]) { ra = maHoa(d, trong, q); if (byte(ra) <= k.nguong || (trong && !coWebp)) break; }
      if (byte(ra) <= k.nguong || lon <= k.min) break;
      lon = Math.max(k.min, Math.round(lon * .85));
    }
    return ra;
  }
  g.NenAnh = { nen, byte, KIEU };
})(window);
