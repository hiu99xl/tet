# Đếm ngược Tết

Trang tĩnh: https://tet.ap.vn

## Sửa nội dung

- `src/index.html` — source dễ đọc, sửa mọi thứ ở đây.
- `index.html` (thư mục gốc) — bản build đã minify + obfuscate (để mở thử tại máy).
- `.github/workflows/pages.yml` — CI build và deploy.

Quy trình: sửa `src/index.html`, commit, push lên `main`. GitHub Actions sẽ tự chạy `npm ci && npm run build` rồi deploy **chỉ** `index.html`, `CNAME`, `.nojekyll` — source và file build script không được phục vụ trên web.

Muốn xem trước ở máy:

```sh
npm install   # lần đầu
npm run build
open index.html
```

Lưu ý: obfuscate chỉ làm code khó đọc/khó copy, không thể chặn hoàn toàn việc xem source của một trang tĩnh.
