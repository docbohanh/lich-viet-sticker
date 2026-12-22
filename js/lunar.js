/* Âm lịch Việt Nam (múi giờ +7), can chi, 12 thần, 12 trực.
   Phần đổi âm dương theo thuật toán của Hồ Ngọc Đức. */
(function (root) {
  const TZ = 7, INT = Math.floor, PI = Math.PI;

  function jdFromDate(d, m, y) {
    const a = INT((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045;
  }
  function jdToDate(jd) {
    const a = jd + 32044, b = INT((4 * a + 3) / 146097), c = a - INT((b * 146097) / 4);
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return { d: e - INT((153 * m + 2) / 5) + 1, m: m + 3 - 12 * INT(m / 10), y: b * 100 + d - 4800 + INT(m / 10) };
  }
  function newMoonDay(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C += -0.4068 * Math.sin(Mp * dr) + 0.0161 * Math.sin(dr * 2 * Mp) - 0.0004 * Math.sin(dr * 3 * Mp);
    C += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mp)) - 0.0074 * Math.sin(dr * (M - Mp));
    C += 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mp));
    C += 0.0010 * Math.sin(dr * (2 * F - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
    const dt = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return INT(jd + C - dt + 0.5 + TZ / 24);
  }
  // Kinh độ mặt trời (độ, 0-360) lúc 0h giờ Việt Nam của ngày Julius jdn
  function sunLongitude(jdn) {
    const T = (jdn - 0.5 - TZ / 24 - 2451545) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * dr * M) + 0.00029 * Math.sin(3 * dr * M);
    const L = L0 + DL;
    return L - 360 * INT(L / 360);
  }
  const sunSector = jdn => INT(sunLongitude(jdn) / 30);
  function lunarMonth11(y) {
    const k = INT((jdFromDate(31, 12, y) - 2415021) / 29.530588853);
    const nm = newMoonDay(k);
    return sunSector(nm) >= 9 ? newMoonDay(k - 1) : nm;
  }
  function leapOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sunSector(newMoonDay(k + i));
    do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solarToLunar(d, m, y) {
    const jd = jdFromDate(d, m, y), k = INT((jd - 2415021.076998695) / 29.530588853);
    let start = newMoonDay(k + 1);
    if (start > jd) start = newMoonDay(k);
    let a11 = lunarMonth11(y), b11 = a11, ly;
    if (a11 >= start) { ly = y; a11 = lunarMonth11(y - 1); } else { ly = y + 1; b11 = lunarMonth11(y + 1); }
    const diff = INT((start - a11) / 29);
    let leap = false, lm = diff + 11;
    if (b11 - a11 > 365) {
      const off = leapOffset(a11);
      if (diff >= off) { lm = diff + 10; if (diff === off) leap = true; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: jd - start + 1, m: lm, y: ly, leap, jd };
  }
  function lunarToSolar(d, m, y, leap) {
    let a11, b11;
    if (m < 11) { a11 = lunarMonth11(y - 1); b11 = lunarMonth11(y); } else { a11 = lunarMonth11(y); b11 = lunarMonth11(y + 1); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = m - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const lo = leapOffset(a11);
      let lmn = lo - 2;
      if (lmn < 0) lmn += 12;
      if (leap && m !== lmn) return null;
      if (leap || off >= lo) off++;
    } else if (leap) return null;
    const r = jdToDate(newMoonDay(k + off) + d - 1), back = solarToLunar(r.d, r.m, r.y);
    return back.d === d && back.m === m && back.leap === !!leap ? r : null; // tháng thiếu không có ngày 30
  }

  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const THANG = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
  const THAN = ['Thanh Long', 'Minh Đường', 'Thiên Hình', 'Chu Tước', 'Kim Quỹ', 'Bảo Quang',
    'Bạch Hổ', 'Ngọc Đường', 'Thiên Lao', 'Huyền Vũ', 'Tư Mệnh', 'Câu Trần'];
  const THAN_TOT = [0, 1, 4, 5, 7, 10];
  const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
  const TRUC_TOT = [1, 2, 3, 4, 8, 10];
  const GIO = [[0, 1, 3, 6, 8, 9], [2, 3, 5, 8, 10, 11], [0, 1, 4, 5, 7, 10], [0, 2, 3, 6, 7, 9], [2, 4, 5, 8, 9, 11], [1, 4, 6, 7, 10, 11]];
  const TAM_NUONG = [3, 7, 13, 18, 22, 27], NGUYET_KY = [5, 14, 23];
  const two = n => String(n).padStart(2, '0');

  function dayInfo(d, m, y) {
    const L = solarToLunar(d, m, y), jd = L.jd, chi = (jd + 1) % 12;
    const than = (chi - ((L.m - 1) % 6) * 2 + 12) % 12;
    const thangTiet = (INT(((sunLongitude(jd) + 45) % 360) / 30) + 2) % 12;
    const truc = (chi - thangTiet + 12) % 12;
    const hoangDao = THAN_TOT.includes(than);
    const kieng = TAM_NUONG.includes(L.d) || NGUYET_KY.includes(L.d);
    return {
      d, m, y, jd, lunar: L, thu: THU[(jd + 1) % 7], cn: (jd + 1) % 7 === 0, dow: jd % 7,
      ngay: CAN[(jd + 9) % 10] + ' ' + CHI[chi],
      thang: CAN[(L.y * 12 + L.m + 3) % 10] + ' ' + CHI[(L.m + 1) % 12] + (L.leap ? ' (nhuận)' : ''),
      nam: CAN[(L.y + 6) % 10] + ' ' + CHI[(L.y + 8) % 12],
      thangTen: THANG[L.m - 1] + (L.leap ? ' nhuận' : ''),
      than: THAN[than], hoangDao, truc: TRUC[truc], xung: CHI[(chi + 6) % 12],
      gio: GIO[chi % 6].map(i => ({ ten: CHI[i], tu: two((i * 2 + 23) % 24) + '–' + two((i * 2 + 1) % 24) + 'h' })),
      tot: hoangDao && TRUC_TOT.includes(truc) && !kieng
    };
  }
  // Số ngày tới mùng Một hoặc Rằm gần nhất
  function countdown(info) {
    for (let i = 0; i < 31; i++) {
      const s = jdToDate(info.jd + i), l = solarToLunar(s.d, s.m, s.y);
      if (l.d === 1 || l.d === 15) {
        const ten = (l.d === 1 ? 'Mùng Một' : 'Rằm') + ' tháng ' + THANG[l.m - 1] + (l.leap ? ' nhuận' : '');
        return i ? `Còn ${i} ngày đến ${ten}` : `Hôm nay là ${ten}`;
      }
    }
  }
  const api = { jdFromDate, jdToDate, solarToLunar, lunarToSolar, dayInfo, countdown, THANG, two };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lunar = api;
})(this);
