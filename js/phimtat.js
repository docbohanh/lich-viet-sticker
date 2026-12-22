/* Dựng phím tắt iOS (plist) cho cả trình duyệt và Node:
   LichVietSticker tải ảnh hôm nay từ máy chủ ảnh; LichViet lấy ảnh lưu sẵn trong thư mục Shortcuts. */
(function (root) {
const ID = { date: '6F1D0C51-7C0B-4E0E-9A43-0B8E5C7A1D01', file: '6F1D0C51-7C0B-4E0E-9A43-0B8E5C7A1D02', img: '6F1D0C51-7C0B-4E0E-9A43-0B8E5C7A1D03', set: '6F1D0C51-7C0B-4E0E-9A43-0B8E5C7A1D04', group: '6F1D0C51-7C0B-4E0E-9A43-0B8E5C7A1D05' };
const out = id => ({ OutputUUID: id, Type: 'ActionOutput' });
const attach = id => ({ Value: out(id), WFSerializationType: 'WFTextTokenAttachment' });
const token = (string, at, value) => ({ Value: { string, attachmentsByRange: { [`{${at}, 1}`]: value } }, WFSerializationType: 'WFTextTokenString' });
const act = (id, p) => ({ WFWorkflowActionIdentifier: 'is.workflow.actions.' + id, WFWorkflowActionParameters: p });

const folderShortcut = {
  WFWorkflowMinimumClientVersionString: '900', WFWorkflowMinimumClientVersion: 900, WFWorkflowClientVersion: '5206.0.6.502',
  WFWorkflowIcon: { WFWorkflowIconStartColor: 4282601983, WFWorkflowIconGlyphNumber: 62502 },
  WFWorkflowInputContentItemClasses: [], WFWorkflowOutputContentItemClasses: [], WFWorkflowTypes: [], WFQuickActionSurfaces: [],
  WFWorkflowHasOutputFallback: false, WFWorkflowHasShortcutInputVariables: false,
  WFWorkflowActions: [
    act('format.date', { UUID: ID.date, WFDateFormatStyle: 'ISO 8601', WFTimeFormatStyle: 'None', WFISO8601IncludeTime: false, WFDate: token('\uFFFC', 0, { Type: 'CurrentDate' }) }),
    act('documentpicker.open', { UUID: ID.file, WFShowFilePicker: false, WFFileErrorIfNotFound: false, WFGetFilePath: token('LichViet/\uFFFC.jpg', 9, out(ID.date)) }),
    act('conditional', { GroupingIdentifier: ID.group, WFControlFlowMode: 0, WFCondition: 100, WFInput: { Type: 'Variable', Variable: attach(ID.file) } }), // 100: có giá trị
    act('detect.images', { UUID: ID.img, WFInput: attach(ID.file) }),
    act('wallpaper.set', { UUID: ID.set, WFInput: attach(ID.img), WFWallpaperLocation: 'Lock Screen', WFWallpaperShowPreview: false, WFWallpaperSmartCrop: false, WFWallpaperLegibilityBlur: false }),
    act('conditional', { GroupingIdentifier: ID.group, WFControlFlowMode: 1 }),
    act('notification', { WFNotificationActionTitle: 'Lịch Việt', WFNotificationActionBody: 'Chưa có ảnh cho hôm nay. Mở Lịch Việt sticker để tạo thêm ảnh.' }),
    act('conditional', { GroupingIdentifier: ID.group, WFControlFlowMode: 2 })
  ],
  WFWorkflowImportQuestions: [{ Category: 'Parameter', ParameterKey: 'WFSelectedPoster', ActionIndex: 4, Text: 'Chọn hình nền dạng Ảnh trên Màn hình khoá để thay bằng tờ lịch mỗi ngày.' }]
};


/* ---------- LichVietSticker: tải ảnh từ máy chủ ảnh ---------- */
// Nền trơn sáng, tối cho màn hình chính (PNG 1 bit)
const bg = {"light": "iVBORw0KGgoAAAANSUhEUgAABJIAAAnkAQMAAABsj9lAAAAABlBMVEX06NX06NXwmaPGAAABgklEQVR42u3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4GuBsAAQJB1P4AAAAASUVORK5CYII=", "dark": "iVBORw0KGgoAAAANSUhEUgAABJIAAAnkAQMAAABsj9lAAAAABlBMVEUbJDMbJDNE4lk9AAABgklEQVR42u3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4GuBsAAQJB1P4AAAAASUVORK5CYII="};
// id: ID cấu hình điền sẵn; khi để trống, phím tắt dùng cfg.defaultId. cfg.server: địa chỉ máy chủ ảnh
function artifactShortcut(id = '', cfg = {}) {
  const { server = '', defaultId = '', cauHinh = '', khoa = '', base = ART, fallbackId = DU_PHONG } = cfg; // cauHinh: JSON gửi kèm khi không có ID; khoa: lấy cấu hình mặc định đặt từ trang
  const A = []; let n = 0;
  const uid = () => `A7C3E1D0-52B4-4F6A-8E19-0000000000${(++n).toString(16).toUpperCase().padStart(2, '0')}`;
  const add = (id, p) => { const UUID = uid(); A.push(act(id, { UUID, ...p })); return UUID; };
  const text = v => add('gettext', { WFTextActionText: v }), copy = id => text(token('\uFFFC', 0, out(id)));
  // WFCondition: 4 là, 5 không là, 99 chứa, 100 có giá trị
  function when(id, cond, value, yes, no) {
    const g = uid(), c = (mode, p) => add('conditional', { GroupingIdentifier: g, WFControlFlowMode: mode, ...p });
    c(0, { WFCondition: cond, ...(value == null ? {} : { WFConditionalActionString: value }), WFInput: { Type: 'Variable', Variable: attach(id) } });
    yes(); if (no) { c(1); no(); } return c(2); // kết quả của khối "Nếu"
  }
  function menu(prompt, items) {
    const g = uid(); add('choosefrommenu', { GroupingIdentifier: g, WFControlFlowMode: 0, WFMenuPrompt: prompt, WFMenuItems: items.map(i => i[0]) });
    items.forEach(([t, f]) => { add('choosefrommenu', { GroupingIdentifier: g, WFControlFlowMode: 1, WFMenuItemTitle: t }); f(); });
    return add('choosefrommenu', { GroupingIdentifier: g, WFControlFlowMode: 2 });
  }
  const picture = id => add('detect.images', { WFInput: attach(id) });
  const wallpaper = (id, where) => { add('wallpaper.set', { WFInput: attach(id), WFWallpaperLocation: where, WFWallpaperShowPreview: false, WFWallpaperSmartCrop: false, WFWallpaperLegibilityBlur: false }); return A.length - 1; };

  const mode = text('0'), input = text(id); let home, lock;
  // Tải ảnh hôm nay từ máy chủ ảnh: <server>/api/anh?id=<ID>&ngay=<yyyy-mm-dd>
  const date = add('format.date', { WFDateFormatStyle: 'ISO 8601', WFTimeFormatStyle: 'None', WFISO8601IncludeTime: false, WFDate: token('\uFFFC', 0, { Type: 'CurrentDate' }) });
  // tìm ID 32 ký tự trong ô nhập (dán cả link cũng được); không có thì dùng ID mặc định
  const found = add('text.match', { WFMatchTextPattern: '[0-9a-f]{32}', WFMatchTextCaseSensitive: false, text: token('\uFFFC', 0, out(input)) });
  const chosen = when(found, 100, null, () => copy(add('getitemfromlist', { WFInput: attach(found), WFItemSpecifier: 'First Item' })), () => text(defaultId || ''));
  const pre = server.replace(/\/+$/, '') + '/api/anh?' + (/^[0-9a-f]{32}$/.test(khoa) ? 'k=' + khoa + '&' : '') + 'id=', mid = '&ngay=';
  const body = cauHinh ? text(cauHinh) : null; // máy chủ không lưu mẫu: gửi cấu hình trong thân yêu cầu POST
  const file = add('downloadurl', { ...(body ? { WFHTTPMethod: 'POST', WFHTTPBodyType: 'File', WFRequestVariable: attach(body) } : { WFHTTPMethod: 'GET' }), WFURL: { Value: { string: pre + '\uFFFC' + mid + '\uFFFC', attachmentsByRange: { [`{${pre.length}, 1}`]: out(chosen), [`{${pre.length + 1 + mid.length}, 1}`]: out(date) } }, WFSerializationType: 'WFTextTokenString' } });
  const named = n => ({ Value: { Type: 'Variable', VariableName: n }, WFSerializationType: 'WFTextTokenAttachment' });
  const keepImg = id => add('setvariable', { WFVariableName: 'AnhLich', WFInput: attach(id) });
  // Chỉ nhận khi máy chủ trả về tệp JPEG: trang báo lỗi dạng chữ mà đưa qua "Lấy ảnh" sẽ bị biến thành ảnh chụp chữ
  const isJpg = f => add('properties.files', { WFInput: attach(f), WFContentItemPropertyName: 'File Extension' });
  when(isJpg(file), 99, 'jp', () => keepImg(picture(file)), () => {
    // Máy chủ ảnh lỗi: lấy ảnh làm sẵn trên artifact (danh mục {"yyyy-mm-dd": link ảnh}), nếu có ảnh cho hôm nay
    if (!fallbackId) return;
    const dict = add('detect.dictionary', { WFInput: attach(add('downloadurl', { WFHTTPMethod: 'GET', WFURL: base.replace(/\/+$/, '') + '/_blob/' + fallbackId })) });
    const url = add('getvalueforkey', { WFInput: attach(dict), WFGetDictionaryValueType: 'Value', WFDictionaryKey: token('\uFFFC', 0, out(date)) });
    when(url, 100, null, () => { const f = add('downloadurl', { WFHTTPMethod: 'GET', WFURL: token('\uFFFC', 0, out(url)) }); when(isJpg(f), 99, 'jp', () => keepImg(picture(f))); });
  });
  const photo = picture(add('getvariable', { WFVariable: named('AnhLich') }));
  // Không lấy được ảnh ở cả hai nơi (mất mạng, máy chủ lỗi, hết ảnh làm sẵn) thì dừng, giữ nguyên hình nền cũ
  when(photo, 100, null, () => {
    when(mode, 5, '4', () => { // màn hình chính: nền trơn sáng hoặc tối
      // Chỉ so sánh với kết quả của hành động Văn bản hay Chi tiết thiết bị; so với "Nếu kết quả" thì iOS báo thiếu giá trị
      const keep = v => add('setvariable', { WFVariableName: 'NenChinh', WFInput: attach(text(v)) });
      const auto = () => { const dev = add('getdevicedetails', { WFDeviceDetail: 'Current Appearance' }); when(dev, 99, 'Dark', () => keep(bg.dark), () => when(dev, 99, 'Tối', () => keep(bg.dark), () => keep(bg.light))); };
      when(mode, 4, '1', () => keep(bg.light), () => when(mode, 4, '2', () => keep(bg.dark),
        () => when(mode, 4, '3', () => menu('Nền màn hình chính lần này', [['Sáng', () => keep(bg.light)], ['Tối', () => keep(bg.dark)], ['Theo hệ thống', auto]]), auto)));
      const code = { Value: { Type: 'Variable', VariableName: 'NenChinh' }, WFSerializationType: 'WFTextTokenAttachment' };
      home = wallpaper(picture(add('base64encode', { WFInput: code, WFEncodeMode: 'Decode' })), 'Home Screen');
    });
    lock = wallpaper(photo, 'Lock Screen');
  });

  const ask = (ActionIndex, ParameterKey, Text, DefaultValue) => ({ Category: 'Parameter', ParameterKey, ActionIndex, Text, ...(DefaultValue == null ? {} : { DefaultValue }) });
  return { ...folderShortcut, WFWorkflowIcon: { WFWorkflowIconStartColor: 4292093695, WFWorkflowIconGlyphNumber: 62502 }, WFWorkflowActions: A, WFWorkflowImportQuestions: [
    ask(0, 'WFTextActionText', 'Nhập một số cho nền màn hình chính. 0 = Theo hệ thống, 1 = Sáng, 2 = Tối, 3 = Hỏi mỗi lần (chỉ chạy thủ công), 4 = Không đổi.', '0'),
    ask(1, 'WFTextActionText', 'Dán ID cấu hình từ Lịch Việt sticker (Mẫu cấu hình của tôi). Để trống để dùng mẫu mặc định đã chọn khi tải phím tắt.', id),
    ask(home, 'WFSelectedPoster', 'Chọn bộ hình nền sẽ đổi mỗi ngày (ví dụ bộ số 56 trong danh sách hình nền). Màn hình chính của bộ này nhận nền trơn sáng hoặc tối.'),
    ask(lock, 'WFSelectedPoster', 'Chọn lại đúng bộ hình nền vừa chọn (ví dụ bộ số 56) để đặt ảnh lịch lên Màn hình khoá.')
  ] };
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xml = v => Array.isArray(v) ? `<array>${v.map(xml).join('')}</array>` : typeof v === 'boolean' ? `<${v}/>` : typeof v === 'number' ? `<integer>${v}</integer>`
  : typeof v === 'object' ? `<dict>${Object.entries(v).map(([k, x]) => `<key>${esc(k)}</key>${xml(x)}`).join('')}</dict>` : `<string>${esc(v)}</string>`;
const plist = w => `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">${xml(w)}</plist>\n`;


// Kho ảnh làm sẵn trên artifact, dùng khi máy chủ ảnh lỗi
// (bộ ảnh mặc định 22/12/2026 đến 09/02/2027, cỡ 1170×2532)
const ART = 'https://fabcd7cf-396c-4b58-811b-922029ca5772.frame.claudeusercontent.com', DU_PHONG = '50e9eac3361d44639c5103e897319bd5';
// Tệp chạy trên Mac để ký phím tắt, đóng gói cùng phím tắt khi tải từ trang
const KY = "#!/bin/bash\n# K\u00fd ph\u00edm t\u1eaft LichVietSticker tr\u00ean macOS. B\u1ea3n \u0111\u00e3 k\u00fd n\u1eb1m trong th\u01b0 m\u1ee5c DaKy.xxxxxx.\nset -euo pipefail\ncd \"$(dirname \"$0\")\"\nname=\"LichVietSticker.shortcut\"\ndst=\"\"; tmp=\"\"\n\nfinish() {\n  code=$?\n  [ -n \"$tmp\" ] && rm -rf \"$tmp\"\n  if [ \"$code\" -ne 0 ]; then\n    [ -n \"$dst\" ] && rmdir \"$dst\" 2>/dev/null || true\n    echo\n    echo \"Ch\u01b0a k\u00fd \u0111\u01b0\u1ee3c (m\u00e3 l\u1ed7i $code). Ch\u1ee5p l\u1ea1i c\u1eeda s\u1ed5 n\u00e0y \u0111\u1ec3 ki\u1ec3m tra.\"\n    echo \"L\u1ec7nh k\u00fd c\u1ea7n c\u00f3 m\u1ea1ng v\u00e0 macOS 12 tr\u1edf l\u00ean.\"\n  fi\n}\ntrap finish EXIT\n\nif [ ! -f \"$name\" ]; then\n  echo \"Kh\u00f4ng th\u1ea5y $name. H\u00e3y gi\u1ea3i n\u00e9n v\u00e0 \u0111\u1ec3 hai t\u1ec7p c\u00f9ng m\u1ed9t th\u01b0 m\u1ee5c.\"\n  exit 1\nfi\n\n/usr/bin/plutil -lint \"$name\"\ntmp=\"$(mktemp -d)\"\ncp \"$name\" \"$tmp/$name\"\n/usr/bin/plutil -convert binary1 \"$tmp/$name\"\ndst=\"$(mktemp -d \"$PWD/DaKy.XXXXXX\")\"\necho \"\u0110ang k\u00fd...\"\n/usr/bin/shortcuts sign --mode anyone --input \"$tmp/$name\" --output \"$dst/$name\"\ntest -s \"$dst/$name\"\n\necho\necho \"\u0110\u00e3 k\u00fd xong: $dst/$name\"\necho \"M\u1edf t\u1ec7p n\u00e0y \u0111\u1ec3 th\u00eam v\u00e0o app Ph\u00edm t\u1eaft.\"\n/usr/bin/open \"$dst\"\n";
const api = { artifactShortcut, folderShortcut, plist, KY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PhimTat = api;
})(this);
