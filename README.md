# Lịch Việt sticker

Xem tờ lịch theo từng ngày, đổi nền, dán sticker rồi tải ảnh PNG. HTML, CSS và JavaScript thuần, trang không cần build. Riêng máy chủ ảnh cho phím tắt cần `npm install`.

## Chạy

```
npm start
```

Mở http://localhost:5173/lich-am/2026-12-24 (đổi cổng: `node server.js 8080`). Cũng có thể mở thẳng `index.html` bằng trình duyệt.

Mở trên điện thoại cùng Wi-Fi: `npm run lan`, rồi vào địa chỉ in ra. Qua http, nút "Đặt làm hình nền" hiện ảnh để chạm giữ và lưu; bảng chia sẻ của máy chỉ có khi chạy qua https.

`npm test` đối chiếu lịch âm, 12 thần và 12 trực với 8 tháng dữ liệu mẫu, và đổi ngày hai chiều từ 1950 đến 2099.

## Trên điện thoại

Màn chính chỉ có hình nền điện thoại cùng thanh trên gồm ngày dương, ngày âm và nút chuyển ngày (chạm vào ngày để chọn ngày khác). Nút menu bên trái mở các khối Sticker, Kiểu lịch và nền, Lịch tháng, Mẫu cấu hình… trong hộp thoại; nút bên phải mở phần chọn cỡ máy và khoảng trống. Bảng Sticker và Kiểu lịch mở từ dưới lên, không chặn trang, để vừa chỉnh vừa kéo sticker. Mã nằm ở `js/mobile.js`, dùng chung các khối của trang (chuyển vào hộp thoại khi mở, trả về khi đóng).

## Mã truy cập trên Vercel

`middleware.js` chặn người lạ: chưa đăng nhập thì mọi trang hiện ô nhập mã. Mã đúng thì trình duyệt được ghi nhớ 30 ngày (cookie `lv_phien`, ký HMAC).

- Mã băm bcrypt mặc định nằm trong `render/phien.js`. Nên đặt biến môi trường `MA_TRUY_CAP_BCRYPT` trên Vercel (tạo bằng `node -e "console.log(require('bcryptjs').hashSync('mã mới', 12))"`, cần `npm i bcryptjs` một lần trên máy) và xoá mã băm khỏi mã nguồn nếu repo công khai.
- Khoá ký cookie lấy từ `PHIEN_BI_MAT`, không có thì dùng `KV_REST_API_TOKEN`. Đổi khoá này là đăng xuất mọi máy.
- Có Upstash thì mỗi địa chỉ IP chỉ được nhập sai 10 lần trong 15 phút.
- Không chặn `/api/anh`, để phím tắt tải được ảnh. Chạy `server.js` ở máy nhà thì không có mã truy cập.

## Phím tắt tự đổi hình nền

Mỗi ngày phím tắt `LichVietSticker` tải ảnh hôm nay từ máy chủ ảnh:

```
<máy chủ>/api/anh?id=<ID cấu hình>&ngay=yyyy-mm-dd
```

Máy chủ đọc tệp cấu hình theo ID rồi vẽ ảnh ngay lúc đó, bằng cùng mã vẽ với trang (`render/anh.js`, dùng `@napi-rs/canvas`). Không cần tạo sẵn ảnh cho 30 ngày. Không tải được ảnh (mất mạng, máy chủ lỗi, ID sai) thì phím tắt dừng, giữ nguyên hình nền cũ, không báo gì.

### Dựng máy chủ ảnh

Chọn một trong hai cách:

- **Vercel:** đưa thư mục này lên GitHub rồi nhập vào Vercel. `vercel.json` và `api/anh.js` đã có sẵn. Địa chỉ máy chủ là link Vercel cấp.
- **Máy luôn bật:** `npm install` rồi `npm run lan`. Máy chủ tĩnh `server.js` có thêm `/api/anh`.

Thử: mở `<máy chủ>/api/anh`. Thấy tờ lịch hôm nay với nền tự động là được. Không có `id` thì dùng cấu hình trống, không có `ngay` thì lấy hôm nay theo giờ Việt Nam. Tham số tuỳ chọn `w`, `h` đổi cỡ ảnh.

Có hai cách máy chủ nhận cấu hình:

- **Theo ID (GET):** dùng khi mở trang trong artifact. Mẫu lưu vào kho của artifact, phím tắt chỉ gửi ID.
- **Gửi kèm (POST):** dùng khi mở trang ngay trên máy chủ không lưu được mẫu, như Vercel. Mẫu nằm trong trình duyệt, cấu hình được nhúng vào phím tắt và gửi trong thân yêu cầu mỗi lần tải ảnh. Đổi mẫu thì tải lại phím tắt.

Cấu hình được tải từ kho của artifact (`https://fabcd7cf-….frame.claudeusercontent.com/_blob/<ID>`). Đổi nguồn bằng biến môi trường `KHO`. Khi chạy `server.js`, mẫu lưu từ trang local nằm trong `data/cau-hinh/` và được đọc trước.

### Đặt mặc định

Nút **Đặt mặc định** gửi mọi tuỳ chọn hiện tại (cỡ máy, kiểu lịch, nền, sticker, ngày đặc biệt) lên máy chủ ảnh, lưu theo **mã mặc định** của máy (32 ký tự, xem và đổi trong hộp thoại Tải phím tắt). Phím tắt tải bằng nút "Đặt mặc định và tải phím tắt" mang sẵn mã này (`/api/anh?k=<mã>`), nên sau đó chỉ cần bấm Đặt mặc định là ảnh hôm sau đổi theo, không phải cài lại phím tắt.

- Máy chủ lưu mặc định vào Upstash Redis nếu có biến `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (hoặc `KV_REST_API_URL`, `KV_REST_API_TOKEN`). Trên Vercel: mở Storage, thêm Upstash Redis (miễn phí) vào dự án rồi triển khai lại.
- Chạy `server.js` thì lưu vào `data/mac-dinh/`.
- Artifact thường không gửi được tới máy chủ khác, nên hãy bấm Đặt mặc định trên trang mở ngay từ máy chủ ảnh.
- Ảnh riêng (ảnh tải lên, ảnh nền riêng) được gửi tách từng ảnh, lưu theo mã băm nội dung (`lv:anh:<mã>`). Ảnh lớn hơn 600 KB được thu nhỏ (WebP, giữ nền trong suốt) trước khi gửi. Cấu hình chỉ giữ `kv:<mã>` nên luôn nhỏ.
- Mỗi lần Đặt mặc định cũng ghi thành **mặc định chung** của máy chủ. Mở trang ở trình duyệt khác thì trang tự dùng mặc định chung nếu nó mới hơn lần đồng bộ trước của trình duyệt đó.
- Sửa mẫu (nút Sửa trong Mẫu cấu hình của tôi): đổi tên, hoặc thay nội dung bằng tuỳ chọn đang dùng. Trên máy chủ ảnh mẫu giữ nguyên ID nên phím tắt gán ID đó tự đổi theo; trong artifact mẫu nhận ID mới.
- Thứ tự ưu tiên khi vẽ: **ID mẫu** gán trong phím tắt, rồi **mặc định chung**, rồi cấu hình gửi kèm, rồi mặc định theo mã. Nhờ vậy phím tắt cũ không gán ID cũng nhận ảnh theo mặc định mới mà không phải cài lại. Thêm `&rieng=1` vào địa chỉ để bỏ qua mặc định chung.

### Tải phím tắt

Trên trang, bật chế độ hình nền điện thoại rồi bấm **Tải phím tắt tự đổi mỗi ngày**:

1. Nhập địa chỉ máy chủ ảnh (lần sau tự điền).
2. Bấm **Lưu cấu hình hiện tại và tải phím tắt**. Trang lưu mọi tuỳ chọn thành một mẫu mặc định và tải `LichVietSticker.zip`. Trong zip có phím tắt chưa ký (đã gắn ID và địa chỉ máy chủ) và `KyTrenMac.command`.
3. Trên Mac: giải nén, chạy `KyTrenMac.command`, mở tệp đã ký trong thư mục `DaKy.xxxxxx` để thêm vào Phím tắt. iCloud đồng bộ sang iPhone.
4. Tạo tự động hoá lúc 00:01 hằng ngày, chạy ngay lập tức.

Ở mục "Mẫu cấu hình của tôi", mỗi mẫu cũng có nút "Tải phím tắt" và ID để dán vào phím tắt. ID là tệp cấu hình, không đổi được nội dung, nên lưu lại sẽ sinh ID mới. Mẫu cũ (danh mục ảnh kèm `_cauHinh`) vẫn dùng được.

Khi cài, phím tắt hỏi nền màn hình chính (0 theo hệ thống, 1 sáng, 2 tối, 3 hỏi mỗi lần, 4 không đổi) và ID cấu hình.

Tạo phím tắt bằng dòng lệnh, ký luôn nếu chạy trên Mac:

```
MAY_CHU=https://ten-du-an.vercel.app npm run shortcut -- <ID cấu hình>
```

Sửa các bước trong `js/phimtat.js`, địa chỉ mặc định trong `shortcut/config.json`. Phím tắt `LichViet` cũ (lấy ảnh lưu sẵn trong `iCloud Drive/Shortcuts/LichViet`) vẫn được tạo cùng.

## Cấu trúc

| Tệp | Nội dung |
| --- | --- |
| `js/lunar.js` | Đổi âm dương, can chi, hoàng đạo, trực, giờ tốt |
| `js/scenes.js` | 8 nền đầu, tờ lịch bloc, câu chúc và tục ngữ |
| `js/mau.js` | 12 kiểu lịch, 16 nền và bộ sưu tập mẫu |
| `js/stickers.js` | 30 sticker SVG, emoji, viền trắng |
| `js/app.js` | Giao diện, kéo thả, lưu, xuất ảnh |
| `js/nen-anh.js` | Thu nhỏ, nén ảnh tải lên: sticker 720 px (cắt viền trong suốt, WebP giữ nền trong, dưới ~180 KB), ảnh nền 2400 px (dưới ~520 KB) |
| `js/mobile.js` | Thanh trên, menu và hộp thoại trên điện thoại |
| `js/config.js` | Link iCloud của phím tắt |
| `js/phimtat.js`, `shortcut/build.js` | Dựng phím tắt iOS, ký trên Mac |
| `render/anh.js`, `render/may-chu.js`, `api/anh.js` | Vẽ ảnh trên máy chủ cho phím tắt |
| `render/kho.js`, `api/macdinh.js`, `api/cauhinh.js`, `api/mau.js`, `api/bo.js` | Lưu mặc định theo mã, ảnh riêng, mẫu cấu hình có tên (ID = md5 nội dung) danh sách mẫu và bộ sticker riêng, đồng bộ giữa các trình duyệt |
| `js/tuvi.js`, `js/laso.js` | An lá số tử vi 12 cung và giao diện lá số |
| `server.js` | Máy chủ tĩnh, có đường dẫn `/lich-am/YYYY-MM-DD` |

## Tuỳ biến

- **Thêm sticker:** thêm `['ma', 'Tên', 'Nhóm', '<path .../>']` vào `LIB` trong `js/stickers.js`, khung 120 x 120. Nhóm mới tự thành một thẻ.
- **Thêm nền, kiểu lịch, mẫu:** thêm vào `SCENES`, `LAYOUTS`, `PRESETS` trong `js/mau.js`. Hàm `autoScene` quyết định nền tự động theo mùa.
- **Hình nền iPhone:** thêm kích thước máy vào `DEVICES`, chỉnh khoảng trống phía trên ở `TOP` và đáy thẻ ở `BOTTOM` (tỷ lệ theo chiều cao ảnh) trong `js/scenes.js`.
- **Câu dưới tờ lịch:** sửa `DUONG`, `AM`, `TUC_NGU` trong `js/scenes.js`.

## Lưu ý

- Dữ liệu nằm trong `localStorage` của trình duyệt (khoảng 5 MB, gồm cả ảnh tải lên). Dùng "Xuất tệp JSON" để sao lưu.
- Thời tiết lấy từ Open-Meteo, cần mạng và chỉ có trong 16 ngày tới.
- Emoji trông khác nhau tuỳ hệ điều hành. Sticker vẽ sẵn thì giống nhau ở mọi máy. Máy chủ ảnh không có phông emoji màu nên bỏ qua sticker emoji.
- Phông Google Sans và Playfair Display theo giấy phép OFL, kèm trong `fonts/` (bản TTF cho máy chủ ở `render/fonts/`).
