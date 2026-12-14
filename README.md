# Kho game web — DeepFry và Burger

Một thư mục duy nhất để đưa lên GitHub Pages, chứa hai game Godot Web và trang chọn game.

## Nội dung

| Đường dẫn | Dung lượng | Ghi chú |
|---|---|---|
| `index.html` | nhỏ | Trang chọn game |
| `deepfry/` | ~31,1 MB | Bản engine đã nén; cần service worker để bật đa luồng |
| `burger/` | ~24,7 MB | Engine nén thành `index.wasm.gz` (8,95 MB); trang tự giải nén |

Tổng khoảng 55,8 MB. Tệp lớn nhất còn lại là `burger/index.pck` 15,4 MB, nên **mọi tệp đều dưới 25 MB** — có thể upload bằng giao diện web GitHub, không bắt buộc GitHub Desktop.

## Cách Burger xử lý tệp nén

`burger/index.wasm` gốc (43,7 MB) đã được nén thành `burger/index.wasm.gz` (8,95 MB) rồi xóa bản gốc. Một đoạn script nhỏ trong `burger/index.html` chặn lệnh `fetch("index.wasm")` của engine, tải `index.wasm.gz`, giải nén bằng `DecompressionStream` và trả về với `Content-Type: application/wasm`. Nhờ vậy game không cần service worker, không cần header đặc biệt, và vẫn chạy trực tiếp trên GitHub Pages.

Cần trình duyệt có `DecompressionStream` (Chrome/Edge 80+, Firefox 113+, Safari 16.4+). Nếu thiếu, trang sẽ báo lỗi tải `index.wasm`.

Muốn tạo lại bản nén sau khi tải lại tệp gốc: chạy `python compress.py` trong thư mục `burger`.

## Đưa lên GitHub Pages

1. Đưa **toàn bộ nội dung thư mục này** lên nhánh `main`, ở thư mục gốc của repository.
2. **Settings → Pages** → *Deploy from a branch* → `main` → `/ (root)`.
3. Mở `https://<tài-khoản>.github.io/<tên-repo>/` để vào trang chọn game.

## Cách từng game chạy

- **DeepFry**: xuất với đa luồng. `deepfry/sw.js` thêm header COOP/COEP và giải nén `index.wasm.gz`; lần mở đầu tiên trang tự tải lại một lần. Nếu service worker bị chặn, game báo thiếu Cross-Origin Isolation.
- **Burger**: xuất **không** đa luồng (`GODOT_THREADS_ENABLED = false`), nên không cần COOP/COEP và không cần service worker. GitHub Pages phục vụ được ngay; engine được giải nén tại chỗ như mô tả ở trên.
- Cả hai vẫn là bản xuất Web, không phải dự án Godot gốc.

## Chạy thử trên máy

```powershell
cd "D:\Dự án KHKT\games-site"
python -m http.server 8063 --bind 127.0.0.1
```

Mở http://127.0.0.1:8063/, hoặc chạy `start.cmd`.

Không nhấp đúp `index.html`: mở bằng `file://` thì service worker không chạy và DeepFry sẽ lỗi thiếu header.

## Đã kiểm tra

- Trang chọn game hiển thị hai thẻ.
- DeepFry trong `deepfry/`: `crossOriginIsolated = true`, vào tới màn hình giới thiệu.
- Burger trong `burger/`: sau khi nén, trình duyệt chỉ tải `index.wasm.gz` (200), `index.pck` 200, không lỗi console, engine khởi động bình thường. Màn hình đầu rất tối — trang gốc trên itch.io cũng như vậy.
- Chưa thử trên repository GitHub thật và trên điện thoại.

## Giấy phép

Đây là bản sao tệp công khai từ itch.io để chạy thử. Việc công khai lại game cần sự cho phép của tác giả. Kiểm tra trang game trên itch.io trước khi đưa lên trang công khai.
