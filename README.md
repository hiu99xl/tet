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
        && request.resource.data.text.size() <= 200
        && (!('audio' in request.resource.data)
            || (request.resource.data.audio is string
                && request.resource.data.audio.size() < 400
                && request.resource.data.audio.matches('https://[a-z0-9.-]+[.]fpt[.]ai/.*')));
      allow update: if false;
      allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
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

## Đọc lời chúc (FPT.AI, gói miễn phí)

Tivi Samsung không tự đọc được chữ, nên khi gửi lời chúc, máy người gửi gọi FPT.AI tạo file MP3 một lần và lưu link vào lời chúc (`audio`); mọi màn hình phát file đó. Máy không có link thì dùng giọng đọc sẵn của thiết bị (nếu có).

1. Đăng ký tại https://console.fpt.ai, lấy **API key** của dịch vụ Text To Speech.
2. Mở `src/index.html`, tìm `const FPT = { key: ''` và dán key vào, đổi `voice` nếu muốn (`banmai`, `lannhi`, `leminh`, `myan`, `thuminh`, `giahuy`, `linhsan`, `minhquang`).
3. `npm run build`, commit, push.

Key nằm công khai trong trang: người khác chỉ có thể dùng hết hạn mức miễn phí, không phát sinh tiền nếu tài khoản FPT.AI không gắn thẻ. Rules ở trên chỉ cho phép trường `audio` là link `*.fpt.ai`.
