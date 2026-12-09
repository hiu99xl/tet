# Đếm ngược Tết

Trang tĩnh: https://tet.ap.vn

## Sửa nội dung

- `src/index.html` — source dễ đọc, sửa mọi thứ ở đây.
- `index.html` (thư mục gốc) — bản build đã minify + obfuscate (để mở thử tại máy).
- `.github/workflows/pages.yml` — CI build và deploy.

Quy trình: sửa `src/index.html`, commit, push lên `main`. GitHub Actions sẽ tự chạy `npm ci && npm run build` rồi deploy **chỉ** `index.html`, `CNAME`, `.nojekyll`, favicon — source và build script không được phục vụ trên web.

Muốn xem trước ở máy:

```sh
npm install   # lần đầu
npm run build
open index.html
```

## Lời chúc + đăng nhập Google (Firebase, miễn phí)

Khung chat dùng **Firebase Authentication (Google)** và **Firestore** để lưu lời chúc. Gói **Spark** miễn phí, không cần thẻ: Firestore 1 GiB, 50k lượt đọc/ngày, 20k lượt ghi/ngày; đăng nhập Google không tính phí.

Khi chưa cấu hình, khung chat hiện “Chưa cấu hình Firebase”.

### Các bước cài đặt

1. **Tạo project**: https://console.firebase.google.com → *Add project* (tắt Analytics nếu không cần).
2. **Bật Google Sign-In**: *Build → Authentication → Get started → Sign-in method → Google → Enable → Save*.
3. **Tạo Firestore**: *Build → Firestore Database → Create database → Production mode*, chọn region `asia-southeast1`.
4. **Dán rules**: Firestore → tab *Rules*, dán nội dung dưới rồi **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /wishes/{wish} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.text is string
        && request.resource.data.text.size() > 0
        && request.resource.data.text.size() <= 200;
      allow update: if false;
      allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
    }
    // MP3 of a wish, written once by the person who sent it
    match /wishAudio/{wish} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && get(/databases/$(database)/documents/wishes/$(wish)).data.uid == request.auth.uid
        && request.resource.data.mp3 is string
        && request.resource.data.mp3.size() < 800000;
      allow update: if false;
      // the sender removes it about 2 minutes after sending, once every open screen has played it
      allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
    }
    // songs people order (🎵 button, or "@music" in the wish box); every screen with music on plays them in turn
    match /songQueue/{id} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.url is string
        && request.resource.data.url.size() < 400
        && (request.resource.data.url.matches('https://(api[.]|on[.])?soundcloud[.]com/.+')
          || request.resource.data.url.matches('https://www[.]youtube[.]com/watch[?]v=[A-Za-z0-9_-]{11}'))
        && request.resource.data.title is string
        && request.resource.data.title.size() <= 200;
      // anyone signed in may drag the queue into a new play order (only the order field)
      allow update: if request.auth != null
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['order'])
        && request.resource.data.order is number;
      allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
    }
    // live music: only hiu99xl@gmail.com may start or change it; everyone else just listens
    match /musicLive/main {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email == 'hiu99xl@gmail.com';
    }
  }
}
```

5. **Lấy config**: *Project settings* (bánh răng) → *General* → *Your apps* → biểu tượng Web `</>` → đăng ký app → copy `firebaseConfig`.
6. **Dán vào code**: mở `src/index.html`, tìm `const CFG = {` và thay 6 giá trị, rồi:
   ```sh
   npm run build
   git add -A && git commit -m "Configure Firebase" && git push
   ```
7. **Cho phép domain**: Authentication → *Settings → Authorized domains* → thêm `tet.ap.vn` (`localhost` có sẵn; thêm `hiu99xl.github.io` nếu cần).

Sau khi cấu hình, người xem đọc được lời chúc của mọi người; muốn gửi thì phải đăng nhập Google.

Lưu ý: obfuscate chỉ làm code khó đọc/khó copy, không thể chặn hoàn toàn việc xem source của một trang tĩnh.

## Đọc lời chúc (FPT AI Factory)
Tivi Samsung không tự đọc được chữ. Khi gửi lời chúc, máy người gửi gọi FPT AI Factory (`token-api.fpt.ai`, model `FPT.TTS-pro`) tạo MP3 một lần và lưu vào `wishAudio/{id}`; mọi màn hình tải về và phát. Không có MP3 thì dùng giọng đọc sẵn của thiết bị (nếu có).

- Key: FPT AI Factory → Serverless Inference → API Keys, chỉ chọn 2 model Text to Speech. Dán vào `const FPT = { key: ...` trong `src/index.html`.
- Giọng: `std_quanganh` (Quang Anh, nam). Các giọng khác: `std_banmai`, `fci_phuongan`, `fci_vietkhoa`, `fci_xuantoan`.
- MP3 bị người gửi xoá sau khoảng 2 phút (hoặc lần sau họ mở trang), nên `wishAudio` không phình ra.
- Có tính phí: FPT.TTS-pro khoảng 16,5 USD / 1 triệu ký tự (~40đ cho một lời chúc 100 ký tự). Key nằm công khai trong trang, nên đặt hạn mức chi tiêu (User Quotas) trên FPT AI Factory.

## Phát nhạc cho mọi người (chỉ admin)

Chỉ tài khoản **hiu99xl@gmail.com** thấy nút phát nhạc (biểu tượng sóng) ở góc phải dưới. Khi bật:

- Máy admin phát nhạc Tết như bình thường và ghi trạng thái (bài, vị trí, đang phát/tạm dừng) vào `musicLive/main` mỗi 5 giây.
- Mọi máy đang mở trang tự phát đúng bài đó, nhảy tới đúng vị trí; lệch quá 1,5 giây sẽ tự chỉnh.
- Admin đổi bài (order, chuyển bài) → các máy chuyển theo.
- Người thường chỉ có **order bài** và **kéo thả đổi thứ tự phát** trong "Hàng chờ" (hoặc bấm ▲▼ — dùng được cả trên điện thoại và TV). Thứ tự này áp dụng cho mọi màn hình.
- Trong panel admin có **bộ điều khiển**: ⏸/▶ tạm dừng hoặc phát, thanh tua, −10s / +10s, ⏭ bài tiếp theo. Mọi máy làm theo ngay (tạm dừng cùng lúc, nhảy tới đúng chỗ admin tua). Người xem chạm màn hình cũng không tự phát lại khi admin đang dừng.
- Bài YouTube (order hoặc admin chọn) cũng phát live như bài SoundCloud. Tivi chặn tiếng vẫn chạy video tắt tiếng đúng nhịp, bấm OK một lần là có tiếng.
- Trong panel admin có nút **"Chọn bài phát ngay"**: mở danh sách bài, bấm một bài là mọi máy chuyển sang bài đó ngay lập tức. Khi đang ở chế độ live, người khác order bài cũng không chen được vào nhạc của admin.
- Trong "Hàng chờ", admin có nút **▶** cạnh từng bài người khác order: bấm là phát bài đó ngay (đang live thì mọi máy phát theo; không live thì phát trên máy admin và đưa bài lên đầu hàng chờ).
- Âm lượng nhạc luôn ở 50% so với giọng đọc lời chúc (100%). Khi đọc lời chúc, nhạc (SoundCloud và YouTube) giảm còn 5%, không dừng và không tải lại; đọc xong tự về 50%. Giọng đọc phát qua Web Audio để tivi / điện thoại không tự dừng nhạc; nếu máy vẫn dừng thì trang bật lại ngay.
- Mở `https://tet.ap.vn/?debug` để xem log âm thanh ở góc trái dưới (lời chúc bắt đầu/kết thúc, nhạc bị dừng do đâu) khi cần tìm lỗi trên một thiết bị.
- Máy khác cần chạm vào trang một lần (chính sách autoplay của trình duyệt) rồi mới nghe được.
- Admin phải giữ trang mở; đóng quá 2 phút thì các máy ngừng theo.

Cần **cập nhật rules ở mục 4** để có `musicLive`; tài khoản khác không ghi được vào đó kể cả khi sửa code.
