# Ảnh bằng chứng báo cáo vi phạm

## API dành cho Bình

`POST /api/v1/reports` nhận hai định dạng. JSON cũ tiếp tục dùng khi không có ảnh.
Khi đính kèm ảnh, gửi `multipart/form-data` gồm bốn trường text
`targetType`, `targetId`, `reason`, `description` và các file cùng tên `files`.
Không tự đặt header Content-Type khi dùng FormData: trình duyệt cần sinh boundary.

```javascript
const form = new FormData();
form.append('targetType', 'ITEM'); // hoặc USER
form.append('targetId', String(targetId));
form.append('reason', 'FRAUD');
form.append('description', description);
selectedFiles.forEach(file => form.append('files', file));

const response = await fetch(`${API_BASE}/api/v1/reports`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${accessToken}` },
  body: form,
});
const result = await response.json();
if (!response.ok) throw new Error(result.message);
// 201: result.images = [{ imageId, position, sizeBytes, contentType, url }]
```

- Ảnh không bắt buộc, tối đa 6 ảnh/báo cáo, tối đa 5 MB/file, tổng request tối đa 32 MB.
- Chỉ JPEG/PNG thực, tối đa 20 megapixel. Backend giải mã và nén lại thành JPEG,
  cạnh dài tối đa 1600 px. Tệp rỗng, tệp giả ảnh hoặc ảnh lỗi nhận 400;
  request quá giới hạn multipart nhận 413. Ảnh gửi vào phải là file, không phải URL.
- `GET /api/v1/me/reports` và `GET /api/v1/admin/reports` trả thêm `images`;
  báo cáo cũ hoặc không đính kèm trả `images: []`.
- URL ảnh là đường dẫn tương đối, phải ghép với API_BASE và gửi JWT.
  Chỉ người gửi báo cáo và ADMIN được đọc. Người bị báo cáo, chủ bài và thành viên
  khác nhận 404. Không truyền JWT vào URL, không dùng URL này trực tiếp trong img src.

```javascript
const imageResponse = await fetch(`${API_BASE}${image.url}`, {
  headers: { Authorization: `Bearer ${accessToken}` },
});
if (!imageResponse.ok) throw new Error('Không tải được bằng chứng');
const previewUrl = URL.createObjectURL(await imageResponse.blob());
// Đặt previewUrl vào img src; gọi URL.revokeObjectURL(previewUrl) khi bỏ ảnh/unmount.
```

Bốn trường text giữ nguyên validation và các giá trị enum trên Swagger.
Báo cáo trùng đang OPEN/IN_REVIEW trả 409. Tạo báo cáo và lưu ảnh trong cùng
transaction; một ảnh không hợp lệ sẽ không tạo báo cáo dở dang.

## Database và triển khai

Thêm bảng REPORT_IMAGES (quan hệ REPORTS 1–N REPORT_IMAGES). UNIQUE(report_id,
image_position) kết hợp CHECK vị trí 1–6 giới hạn tối đa sáu ảnh ngay tại database.
Ảnh lưu dạng nhị phân trong database, không phụ thuộc filesystem tạm của Render.
Trên Supabase, bảng bật Row Level Security và không tạo policy truy cập từ client;
backend dùng kết nối PostgreSQL của chủ bảng, kiểm tra JWT trước khi trả ảnh.
Danh sách chỉ truy vấn metadata, không đọc byte ảnh; lấy ảnh qua endpoint có phân quyền.
Phương án này phù hợp quy mô đồ án; dung lượng ảnh tính vào quota database Supabase.

Với database đang dùng, chạy **một** migration đúng hệ quản trị trước khi khởi động
backend mới:

- Supabase SQL Editor: nội dung `database/migrations/report-images-postgres.sql`.
- MySQL local: chọn database ứng dụng rồi chạy `database/migrations/report-images-mysql.sql`.

Database mới dùng schema đầy đủ đã bổ sung bảng. Backend chỉ kiểm tra schema khi
khởi động, không tự thay đổi bảng. Migration chỉ tạo bảng mới, không xóa dữ liệu cũ.
Sau migration, deploy backend mới, kiểm tra Swagger và cho frontend chuyển sang FormData.

## Kiểm chứng ngày 29/11/2026

- Maven test/package: 52 kiểm thử đạt, build thành công.
- Tích hợp PostgreSQL 17.5 và MySQL 8.0.46: 45 nhóm kiểm tra đạt trên mỗi hệ.
- Kiểm tra migration chạy hai lần, giữ nguyên báo cáo cũ; tạo đủ sáu ảnh và đọc
  ảnh qua JWT; từ chối người ngoài, file lỗi và file quá lớn; JSON cũ vẫn hoạt động;
  ràng buộc vị trí ảnh và xóa liên đới hoạt động trên cả hai hệ quản trị.
- File kết quả nằm trong `target/report-images-postgres-results.json` và
  `target/report-images-mysql-results.json` (database kiểm thử riêng, không gửi mail thật).

Lệnh kiểm thử trên các instance LOCAL riêng đã cấu hình:

```powershell
.\mvnw.cmd -o test package
python scripts/integration_test.py --psql <duong-dan-psql>  # PostgreSQL 127.0.0.1:15432
python scripts/integration_test.py --mysql <duong-dan-mysql> # MySQL 127.0.0.1:13317
```
