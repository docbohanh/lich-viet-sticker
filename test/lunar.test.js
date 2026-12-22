// Chạy: npm test. Dữ liệu đối chiếu từ trang tham khảo, 08/2026 đến 04/2027.
const L = require('../js/lunar.js'), assert = require('assert');
const good = {
  '2026-8': '2:20/6 Tư Mệnh Trừ|16:4/7 Tư Mệnh Mãn|18:6/7 Thanh Long Định|22:10/7 Kim Quỹ Thành|28:16/7 Tư Mệnh Mãn',
  '2026-9': '9:28/7 Tư Mệnh Trừ|11:1/8 Tư Mệnh Bình|18:8/8 Bảo Quang Khai|30:20/8 Bảo Quang Khai',
  '2026-10': '5:25/8 Tư Mệnh Bình|13:4/9 Kim Quỹ Khai|19:10/9 Tư Mệnh Định|25:16/9 Kim Quỹ Khai|28:19/9 Ngọc Đường Trừ',
  '2026-11': '6:28/9 Kim Quỹ Khai|17:9/10 Minh Đường Thành|23:15/10 Ngọc Đường Mãn|29:21/10 Minh Đường Thành',
  '2026-12': '8:30/10 Tư Mệnh Định|12:4/11 Thanh Long Thành|17:9/11 Bảo Quang Trừ|19:11/11 Ngọc Đường Bình|24:16/11 Thanh Long Thành|29:21/11 Bảo Quang Trừ',
  '2027-1': '5:28/11 Thanh Long Thành|6:29/11 Minh Đường Thành|8:1/12 Minh Đường Khai|11:4/12 Kim Quỹ Trừ|23:16/12 Kim Quỹ Trừ|24:17/12 Bảo Quang Mãn|26:19/12 Ngọc Đường Định',
  '2027-3': '2:25/1 Kim Quỹ Mãn|3:26/1 Bảo Quang Bình|16:9/2 Kim Quỹ Bình|17:10/2 Bảo Quang Định|28:21/2 Kim Quỹ Bình',
  '2027-4': '8:2/3 Minh Đường Trừ|17:11/3 Tư Mệnh Khai|23:17/3 Kim Quỹ Định'
};
let bad = 0;
for (const k in good) {
  const [y, m] = k.split('-').map(Number), out = [];
  for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
    const i = L.dayInfo(d, m, y);
    if (i.tot) out.push(`${d}:${i.lunar.d}/${i.lunar.m} ${i.than} ${i.truc}`);
  }
  if (out.join('|') !== good[k]) { bad++; console.log(k, '\n có  ', out.join('|'), '\n cần ', good[k]); }
}
const n = L.dayInfo(24, 12, 2026);
assert.equal([n.ngay, n.thang, n.nam, n.xung, L.countdown(n)].join('; '), 'Nhâm Thân; Canh Tý; Bính Ngọ; Dần; Còn 15 ngày đến Mùng Một tháng Chạp');
assert.deepEqual(L.lunarToSolar(1, 1, 2027, false), { d: 6, m: 2, y: 2027 });
assert.deepEqual(L.lunarToSolar(1, 1, 2025, false), { d: 29, m: 1, y: 2025 });
assert.equal(L.solarToLunar(25, 7, 2025).leap, true); // nhuận tháng 6 năm 2025
for (let j = L.jdFromDate(1, 1, 1950); j < L.jdFromDate(1, 1, 2100); j++) {
  const s = L.jdToDate(j), l = L.solarToLunar(s.d, s.m, s.y);
  assert.deepEqual(L.lunarToSolar(l.d, l.m, l.y, l.leap), s);
}
assert.equal(bad, 0); console.log('OK');
