/* Khung giao diện: menu trái, nút cấu hình máy bên phải, các mục mở thành hộp thoại.
   Chỉ điều khiển mở/đóng hộp thoại; mọi xử lý dữ liệu vẫn nằm trong app.js. */
(() => {
  const $ = id => document.getElementById(id);
  const open = id => { const d = $(id); if (d && !d.open) d.showModal(); };
  const closeAfter = (id, ms = 0) => setTimeout(() => { const d = $(id); if (d && d.open) d.close(); }, ms);

  $('menuBtn').onclick = () => open('menu');
  $('devBtn').onclick = () => open('dDev');
  $('stBtn').onclick = () => open('dSt');

  document.addEventListener('click', e => {
    const t = e.target;
    const opener = t.closest('[data-open]');
    if (opener) { const host = opener.closest('dialog'); if (host) host.close(); open(opener.dataset.open); return; }
    if (t.closest('[data-close]')) { t.closest('dialog').close(); return; }
    if (t.tagName === 'DIALOG' && t.classList.contains('sheet')) t.close(); // chạm ra ngoài khung
  });

  // Mục trong menu tự mở hộp thoại riêng (app.js / laso.js): đóng menu sau khi chúng chạy
  $('menu').addEventListener('click', e => { if (e.target.closest('.mlist button:not([data-open])')) closeAfter('menu'); });

  // Dán sticker xong thì đóng hộp thoại để kéo sticker trên ảnh
  $('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.classList.contains('del')) closeAfter('dSt', 60); });
  $('fText').addEventListener('submit', () => closeAfter('dSt', 60));
  $('eDel').addEventListener('click', () => closeAfter('dSt', 60));

  // Chọn ngày trong lịch tháng hoặc danh sách ngày tốt thì quay về hình nền
  $('cal').addEventListener('click', e => { if (e.target.closest('button')) closeAfter('dCal'); });
  $('good').addEventListener('click', e => { if (e.target.closest('button')) closeAfter('dCal'); });
  $('galOpen').addEventListener('click', () => closeAfter('dBg'));

  // Ô chọn ngày: chạm tiêu đề để mở lịch chọn ngày
  $('goto').addEventListener('click', e => { try { e.target.showPicker(); } catch (x) { /* trình duyệt cũ tự mở */ } });

  // Có sticker đang chọn trên ảnh thì nút dưới cùng thành "Sửa sticker"
  const sync = () => { const on = !$('edit').hidden; $('stLbl').textContent = on ? 'Sửa sticker' : 'Sticker'; $('stBtn').classList.toggle('on', on); };
  new MutationObserver(sync).observe($('edit'), { attributes: true, attributeFilter: ['hidden'] }); sync();
})();
