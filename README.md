# Đếm ngược Tết

Trang tĩnh: https://tet.ap.vn

## Sửa nội dung

- `src/index.html` — source dễ đọc, sửa mọi thứ ở đây.
- `index.html` (thư mục gốc) — **bản build** đã minify + obfuscate, là file GitHub Pages phục vụ.

Sau khi sửa `src/index.html`:

```sh
npm install   # lần đầu
npm run build
git add -A && git commit && git push
```

Đừng sửa trực tiếp `index.html`: lần build sau sẽ ghi đè.

Lưu ý: obfuscate chỉ làm code khó đọc/khó copy, không thể chặn hoàn toàn việc xem source của một trang tĩnh.
