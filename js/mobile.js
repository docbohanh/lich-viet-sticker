/* Giao diện điện thoại: thanh trên gọn, menu bên trái, các khối mở trong hộp thoại.
   Khối được chuyển vào hộp thoại khi mở và trả về chỗ cũ khi đóng, nên vẫn dùng chung mã của trang. */
(function () {
  const $ = id => document.getElementById(id), mq = matchMedia('(max-width: 700px)');
  const menu = $('menu'), sheet = $('sheet'), body = $('shBody');
  const TITLE = { pSt: 'Sticker', pBg: 'Kiểu lịch và nền', pMk: 'Ngày đặc biệt', pCal: 'Lịch tháng', pGood: 'Ngày tốt trong tháng', pCv: 'Đổi ngày âm dương', pBk: 'Sao lưu cấu hình', weather: 'Thời tiết', wallOpt: 'Màn hình điện thoại' };
  const LIVE = ['pSt', 'pBg']; // mở không chặn trang, để vừa chỉnh vừa xem và kéo sticker trên ảnh
  let moved = null, openId = '';

  function close() { if (sheet.open) sheet.close(); }
  sheet.addEventListener('close', () => {
    if (moved) { moved.mark.replaceWith(moved.el); moved = null; }
    openId = ''; document.body.classList.remove('live');
  });
  function open(id) {
    const el = $(id); if (!el) return; close();
    const mark = document.createComment(id); el.replaceWith(mark); body.append(el); moved = { el, mark }; openId = id;
    $('shT').textContent = TITLE[id] || ''; sheet.classList.toggle('live', LIVE.includes(id));
    if (LIVE.includes(id)) { document.body.classList.add('live'); sheet.show(); } else sheet.showModal();
    body.scrollTop = 0;
  }
  $('shClose').onclick = close;
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });

  $('mMenu').onclick = () => { close(); $('mnW').hidden = $('weather').hidden; menu.showModal(); };
  $('mnClose').onclick = () => menu.close();
  menu.addEventListener('click', e => {
    if (e.target === menu) return menu.close();
    const b = e.target.closest('button[data-p], button[data-c]'); if (!b) return;
    menu.close();
    if (b.dataset.p) open(b.dataset.p); else $(b.dataset.c).click();
  });
  $('mSet').onclick = () => openId === 'wallOpt' ? close() : open('wallOpt');
  $('mPrev').onclick = () => $('prev').click(); $('mNext').onclick = () => $('next').click();
  $('mDate').onclick = () => { const g = $('goto'); try { g.showPicker(); } catch (e) { g.focus(); g.click(); } };

  // Chọn ngày trong lịch tháng hay danh sách ngày tốt thì quay lại ảnh
  addEventListener('hashchange', () => { if (['pCal', 'pGood', 'pCv'].includes(openId)) close(); });
  // Chạm vào sticker trên ảnh: mở bảng sửa sticker; bỏ chọn thì đóng bảng nếu đang mở để sửa
  let auto = false;
  document.addEventListener('lv:chon', e => {
    if (!mq.matches) return;
    if (e.detail && openId !== 'pSt' && !(menu.open || (sheet.open && openId))) { open('pSt'); auto = true; }
    else if (!e.detail && auto && openId === 'pSt') { auto = false; close(); }
  });
  sheet.addEventListener('close', () => { auto = false; });
  // Dán sticker xong thì thu bảng xuống để thấy ảnh
  $('grid').addEventListener('click', e => { if (mq.matches && openId === 'pSt' && e.target.closest('button') && !e.target.closest('.del, .new, .tool')) setTimeout(() => sheet.classList.add('min'), 50); });
  $('shT').addEventListener('click', () => sheet.classList.remove('min'));
  sheet.addEventListener('close', () => sheet.classList.remove('min'));
  // Safari iOS: khi có hộp thoại chặn trang, khoá cuộn nền để thao tác vuốt cuộn nội dung hộp thoại
  let lockY = null;
  function lockCheck() {
    const modal = [...document.querySelectorAll('dialog[open]')].some(d => { try { return d.matches(':modal'); } catch (e) { return d !== sheet || !sheet.classList.contains('live'); } });
    const b = document.body.style;
    if (modal && lockY === null) { lockY = scrollY; Object.assign(b, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' }); document.documentElement.classList.add('khoa'); }
    else if (!modal && lockY !== null) { Object.assign(b, { position: '', top: '', left: '', right: '', width: '' }); document.documentElement.classList.remove('khoa'); scrollTo(0, lockY); lockY = null; }
  }
  const watch = new MutationObserver(() => requestAnimationFrame(lockCheck));
  document.querySelectorAll('dialog').forEach(d => watch.observe(d, { attributes: true, attributeFilter: ['open'] }));
  // Rời khổ điện thoại thì trả mọi khối về trang
  mq.addEventListener('change', () => { if (!mq.matches) { close(); if (menu.open) menu.close(); } });
})();
