# DeepFry — bản nén cho GitHub Pages

Thư mục này chứa bản rút gọn để đăng lên GitHub Pages. Game giống hệt bản đầy đủ, nhưng engine và dữ liệu được lưu ở dạng gzip.

## Nội dung

| Tệp | Dung lượng | Vai trò |
|---|---|---|
| `index.html` | ~5 KB | Trang khởi động, chờ service worker rồi chạy game |
| `index.js` | ~362 KB | Mã tích hợp engine Godot |
| `index.wasm.gz` | ~9,3 MB | Engine, đã nén (bản gốc 41,8 MB) |
| `index.pck` | ~22,9 MB | Dữ liệu game, giữ nguyên bản gốc |
| `index.png` | ~21 KB | Ảnh chờ |
| `index.audio*.worklet.js` | ~10 KB | Xử lý âm thanh |
| `sw.js` | nhỏ | Thêm header COOP/COEP và giải nén `.gz` khi chạy |
| `.nojekyll` | 0 B | Tắt xử lý Jekyll của GitHub Pages |

Không còn tệp `index.wasm` gốc trong thư mục này. `sw.js` nhận yêu cầu `index.wasm`, tải `index.wasm.gz`, giải nén bằng `DecompressionStream` rồi trả cho Godot với kiểu `application/wasm`. `index.pck` được giữ nguyên vì nén chỉ giảm khoảng 7% (tài nguyên bên trong vốn đã nén) và bản thô cho thanh tiến trình chính xác hơn.

## Đưa lên GitHub Pages

1. Tạo repository mới, đưa **toàn bộ nội dung thư mục này** lên nhánh `main` ở thư mục gốc.
2. **Settings → Pages** → *Deploy from a branch* → `main` → `/ (root)`.
3. Mở `https://<tài-khoản>.github.io/<tên-repo>/`.

Vì mọi tệp đều dưới 10 MB, có thể upload bằng trang GitHub nếu muốn, không bắt buộc GitHub Desktop.

## Điều kiện và giới hạn

- Lần đầu mở: service worker đăng ký, chiếm trang rồi tự tải lại một lần. Sau đó game mới khởi động. Đây là hành vi bình thường.
- Cần trình duyệt hỗ trợ service worker và `DecompressionStream` (Chrome/Edge 80+, Safari 16.4+, Firefox 113+).
- Nếu service worker bị chặn (chế độ riêng tư một số trình duyệt, chính sách công ty), game sẽ không khởi động. Khi đó dùng bản đầy đủ trên hosting cấu hình được header.
- Giải nén tiêu tốn thêm CPU và bộ nhớ so với tải tệp thô; bù lại thư mục chỉ còn khoảng 32,5 MB thay vì 64,8 MB (giảm khoảng 50%), và engine tải nhanh hơn nhiều trên mạng chậm.
- `Cache-Control: immutable` được đặt cho wasm/pck; khi cập nhật game phải đổi tên phiên bản hoặc xóa cache của service worker và trình duyệt.
- Chưa kiểm tra trên repository GitHub thật; đã kiểm tra chạy trên máy chủ tĩnh không có header COOP/COEP.

## Chạy thử trên máy

```powershell
cd "D:\Dự án KHKT\deepfry-pages"
python -m http.server 8062 --bind 127.0.0.1
```

Mở http://127.0.0.1:8062/. Không cần `serve.py` đặc biệt vì `sw.js` tự lo header.

## Tạo lại bản nén

```powershell
cd "D:\Dự án KHKT\deepfry-pages"
python build_gz.py
```

`build_gz.py` đọc `index.wasm` từ `..\deepfry-web`, ghi `index.wasm.gz` với mốc thời gian cố định (nén lặp lại cho kết quả giống nhau). Nếu cập nhật bản game, chép `index.js`, `index.pck`, `index.png` và các tệp worklet mới vào đây rồi chạy lại.
