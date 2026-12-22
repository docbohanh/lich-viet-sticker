/* An lá số Tử Vi: 12 cung, 14 chính tinh, phụ tinh, đại vận, tiểu vận, sao lưu niên.
   Vị trí cung tính theo địa chi: 0 = Tý ... 11 = Hợi. */
(function (root) {
  const L = root.Lunar || require('./lunar.js');
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CUNG = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'];
  // Nạp âm của 30 cặp can chi, bắt đầu từ Giáp Tý, Ất Sửu
  const NAP_AM = ['Hải Trung Kim', 'Lô Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa', 'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ', 'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy'];
  const CUC = { Thủy: ['Thủy Nhị Cục', 2, 8], Mộc: ['Mộc Tam Cục', 3, 11], Kim: ['Kim Tứ Cục', 4, 5], Thổ: ['Thổ Ngũ Cục', 5, 8], Hỏa: ['Hỏa Lục Cục', 6, 2] };
  // Độ sáng từ Tý đến Hợi: M miếu, V vượng, Đ đắc, B bình, H hãm
  const SANG = { 'Tử Vi': 'BĐMBVMMĐMBVB', 'Liêm Trinh': 'VĐVHMHVĐVHMH', 'Thiên Đồng': 'VHMĐHĐHHMHHĐ', 'Vũ Khúc': 'VMVĐMHVMVĐMH', 'Thái Dương': 'HĐVVVMMĐHHHH', 'Thiên Cơ': 'ĐĐHMMVĐĐVMMH', 'Thiên Phủ': 'MBMBVĐMĐMBVĐ', 'Thái Âm': 'VĐHHHHHĐVMMM', 'Tham Lang': 'HMĐHVHHMĐHVH', 'Cự Môn': 'VHVMHHVHĐMHĐ', 'Thiên Tướng': 'VĐMHVĐVĐMHVĐ', 'Thiên Lương': 'VĐVVMHMĐVHMH', 'Thất Sát': 'MĐMHHVMĐMHHV', 'Phá Quân': 'MVHHĐHMVHHĐH' };
  const HANH = { 'Tử Vi': 'tho', 'Thiên Phủ': 'tho', 'Liêm Trinh': 'hoa', 'Thái Dương': 'hoa', 'Thiên Cơ': 'moc', 'Thiên Lương': 'moc', 'Vũ Khúc': 'kim', 'Thất Sát': 'kim', 'Thiên Đồng': 'thuy', 'Thái Âm': 'thuy', 'Tham Lang': 'thuy', 'Cự Môn': 'thuy', 'Thiên Tướng': 'thuy', 'Phá Quân': 'thuy' };
  const TU_HOA = [['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'], ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'], ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'], ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'], ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']];
  const LOC = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  const HUNG = new Set(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Hóa Kỵ', 'Thiên Hình', 'Thiên Khốc', 'Thiên Hư', 'Thiên Không', 'Kiếp Sát', 'Phá Toái', 'Lưu Hà', 'Cô Thần', 'Quả Tú', 'Thiên La', 'Địa Võng', 'Thiên Thương', 'Thiên Sứ', 'Đẩu Quân', 'Thái Tuế', 'Tang Môn', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Bạch Hổ', 'Điếu Khách', 'Trực Phù', 'Tiểu Hao', 'Đại Hao', 'Phi Liêm', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ', 'Thiên Diêu']);
  const DAM = new Set(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Hóa Kỵ', 'Thiên Hình', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Lộc Tồn', 'Thiên Mã', 'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt']);
  const m12 = n => ((n % 12) + 12) % 12, tri = b => b % 4; // tri: 0 Thân Tý Thìn, 1 Tỵ Dậu Sửu, 2 Dần Ngọ Tuất, 3 Hợi Mão Mùi
  const napAm = (c, b) => NAP_AM[Math.floor(((6 * c - 5 * b) % 60 + 60) % 60 / 2)];
  const MA = [2, 11, 8, 5], DAO = [9, 6, 3, 0];

  // o: {name, nam: bool, d, m, y, lunar: bool, leap: bool, gio: 0..11}; xem: năm muốn xem vận
  function lapLaSo(o, xem) {
    let am, duong;
    if (o.lunar) { duong = L.lunarToSolar(o.d, o.m, o.y, !!o.leap); if (!duong) return null; am = { d: o.d, m: o.m, y: o.y, leap: !!o.leap }; }
    else { const r = L.jdToDate(L.jdFromDate(o.d, o.m, o.y)); if (r.d !== o.d || r.m !== o.m) return null; duong = r; am = L.solarToLunar(o.d, o.m, o.y); }
    const d = am.d, h = o.gio, c = (am.y + 6) % 10, b = (am.y + 8) % 12;
    const m = am.leap && d > 15 ? am.m % 12 + 1 : am.m; // nửa sau tháng nhuận tính sang tháng kế
    const menh = m12(1 + m - h), than = m12(1 + m + h), thuan = (c % 2 === 0) === o.nam ? 1 : -1;
    const canCung = p => (c % 5 * 2 + 2 + m12(p - 2)) % 10;
    const hanhCuc = napAm(canCung(menh), menh).split(' ').pop(), [cuc, k, ts] = CUC[hanhCuc];
    const P = Array.from({ length: 12 }, (_, p) => ({ p, chi: CHI[p], can: CAN[canCung(p)], ten: CUNG[m12(p - menh)], than: p === than, chinh: [], phu: [], luu: [], tuan: false, triet: false }));
    const at = {}, put = (t, p) => { p = m12(p); at[t] = p; P[p].phu.push({ t, hung: HUNG.has(t), dam: DAM.has(t) }); };
    // chính tinh
    const q = Math.ceil(d / k), r = q * k - d, tv = m12(1 + q + (r % 2 ? -r : r)), tp = m12(4 - tv);
    [['Tử Vi', tv], ['Thiên Cơ', tv - 1], ['Thái Dương', tv - 3], ['Vũ Khúc', tv - 4], ['Thiên Đồng', tv - 5], ['Liêm Trinh', tv - 8], ['Thiên Phủ', tp], ['Thái Âm', tp + 1], ['Tham Lang', tp + 2], ['Cự Môn', tp + 3], ['Thiên Tướng', tp + 4], ['Thiên Lương', tp + 5], ['Thất Sát', tp + 6], ['Phá Quân', tp + 10]]
      .forEach(([t, p]) => { p = m12(p); at[t] = p; P[p].chinh.push({ t, sang: SANG[t][p], hanh: HANH[t] }); });
    // theo tháng, giờ, ngày
    put('Tả Phù', 3 + m); put('Hữu Bật', 11 - m); put('Văn Xương', 10 - h); put('Văn Khúc', 4 + h);
    put('Thiên Khôi', [1, 0, 11, 11, 1, 0, 6, 6, 3, 3][c]); put('Thiên Việt', [7, 8, 9, 9, 7, 8, 2, 2, 5, 5][c]);
    const loc = LOC[c]; put('Lộc Tồn', loc);
    TU_HOA[c].forEach((s, i) => put(['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'][i], at[s]));
    put('Thiên Mã', MA[tri(b)]); put('Kình Dương', loc + 1); put('Đà La', loc - 1); put('Địa Không', 11 - h); put('Địa Kiếp', 11 + h);
    put('Hỏa Tinh', [2, 3, 1, 9][tri(b)] + thuan * h); put('Linh Tinh', [10, 10, 3, 10][tri(b)] - thuan * h);
    put('Thiên Hình', 8 + m); put('Thiên Diêu', m); put('Thiên Y', m); put('Thiên Giải', 7 + m); put('Địa Giải', 6 + m);
    put('Thai Phụ', 6 + h); put('Phong Cáo', 2 + h);
    put('Tam Thai', at['Tả Phù'] + d - 1); put('Bát Tọa', at['Hữu Bật'] - d + 1); put('Ân Quang', at['Văn Xương'] + d - 2); put('Thiên Quý', at['Văn Khúc'] - d + 2);
    // theo can, chi năm sinh
    put('Quốc Ấn', loc + 8); put('Đường Phù', loc + 5); put('Thiên Quan', [7, 4, 5, 2, 3, 9, 11, 9, 10, 6][c]); put('Thiên Phúc', [9, 8, 0, 11, 3, 2, 6, 5, 6, 5][c]);
    put('Thiên Trù', [5, 6, 0, 5, 6, 8, 2, 6, 9, 10][c]); put('Lưu Hà', [9, 10, 7, 4, 5, 6, 3, 8, 11, 2][c]); put('L.N Văn Tinh', [5, 6, 8, 9, 8, 9, 11, 0, 2, 3][c]);
    put('Long Trì', 4 + b); put('Phượng Các', 10 - b); put('Giải Thần', 10 - b); put('Thiên Khốc', 6 - b); put('Thiên Hư', 6 + b); put('Thiên Đức', 9 + b); put('Nguyệt Đức', 5 + b);
    put('Hồng Loan', 3 - b); put('Thiên Hỷ', 9 - b); const mua = Math.floor(m12(b + 1) / 3); put('Cô Thần', [2, 5, 8, 11][mua]); put('Quả Tú', [10, 1, 4, 7][mua]);
    put('Đào Hoa', DAO[tri(b)]); put('Hoa Cái', [4, 1, 10, 7][tri(b)]); put('Kiếp Sát', [5, 2, 11, 8][tri(b)]); put('Phá Toái', [5, 1, 9][b % 3]); put('Thiên Không', b + 1);
    put('Thiên Tài', menh + b); put('Thiên Thọ', than + b); put('Đẩu Quân', b - m + 1 + h); put('Thiên La', 4); put('Địa Võng', 10); put('Thiên Thương', menh + 5); put('Thiên Sứ', menh + 7);
    ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'].forEach((t, i) => put(t, b + i));
    ['Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'].forEach((t, i) => put(t, loc + thuan * i));
    ['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'].forEach((t, i) => { P[m12(ts + thuan * i)].vong = t; });
    [0, 1].forEach(i => { P[m12(b - c + 10 + i)].tuan = true; P[m12([8, 6, 4, 2, 0][c % 5] + i)].triet = true; });
    // vận hạn
    const nam = xem || new Date().getFullYear(), tuoi = nam - am.y + 1, c2 = (nam + 6) % 10, b2 = (nam + 8) % 12, dau = [10, 7, 4, 1][tri(b)], chieu = o.nam ? 1 : -1;
    P.forEach(x => { x.daiVan = k + 10 * m12(thuan * (x.p - menh)); x.dangDi = tuoi >= x.daiVan && tuoi < x.daiVan + 10; x.tieuVan = CHI[m12(b + chieu * (x.p - dau))]; });
    const lu = (t, p) => P[m12(p)].luu.push('L.' + t), l2 = LOC[c2];
    if (tuoi > 0) { lu('Thái Tuế', b2); lu('Tang Môn', b2 + 2); lu('Bạch Hổ', b2 + 8); lu('Lộc Tồn', l2); lu('Kình Dương', l2 + 1); lu('Đà La', l2 - 1); lu('Thiên Mã', MA[tri(b2)]); lu('Đào Hoa', DAO[tri(b2)]); TU_HOA[c2].forEach((s, i) => lu(['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'][i], at[s])); }
    return {
      P, menh, than, at, tt: {
        'Họ tên': o.name || 'Chưa đặt tên', 'Âm dương': (c % 2 ? 'Âm ' : 'Dương ') + (o.nam ? 'Nam' : 'Nữ'), 'Dương lịch': `${L.two(duong.d)}/${L.two(duong.m)}/${duong.y}`, 'Âm lịch': `${d}/${am.m}${am.leap ? ' nhuận' : ''}/${am.y} (${CAN[c]} ${CHI[b]})`,
        'Giờ sinh': 'Giờ ' + CHI[h] + ` (${L.two((h * 2 + 23) % 24)}:00–${L.two((h * 2 + 1) % 24)}:00)`, 'Xem vận năm': `${nam} (${CAN[c2]} ${CHI[b2]})`, 'Tuổi âm': tuoi > 0 ? tuoi + ' tuổi' : 'Chưa sinh', 'Bản mệnh': napAm(c, b), 'Cục': cuc,
        'Mệnh chủ': ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'][menh], 'Thân chủ': b === 0 ? 'Linh Tinh' : b === 6 ? 'Hỏa Tinh' : ['', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'][b % 6]
      }
    };
  }
  const api = { lapLaSo, CHI, napAm, SANG_TEN: { M: 'miếu', V: 'vượng', 'Đ': 'đắc', B: 'bình', H: 'hãm' } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TuVi = api;
})(this);
