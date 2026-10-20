# Sprint 6 — Đề xuất trao đổi và chat realtime

**Sinh viên:** Lý Thế An. **Thời gian theo đề cương:** 24/10–07/11/2026.

Backend Spring Boot + MySQL hiện thực phần việc của An: tạo/duyệt đề xuất, giữ trạng thái món đồ và chat riêng hai người. Bình xây dựng giao diện React/Vite gọi các API bên dưới. Mã nguồn Sprint 6 cần được triển khai thì Render mới có các API này.

## 1. Chạy và thử trên Swagger

Tại thư mục `bookexchange`, giữ nguyên `.env` đã cấu hình và chạy:

```powershell
.\run.ps1
```

Mở `http://localhost:8080/docs/index.html`. Có thêm hai nhóm **Đề xuất trao đổi** và **Hội thoại và tin nhắn**. File đặc tả: `src/main/resources/static/docs/openapi.json`; Postman: `postman/Sprint6.postman_collection.json`.

Các bảng `EXCHANGE_REQUESTS`, `CONVERSATIONS`, `MESSAGES` đã có trong schema của dự án. Không chạy lại script khởi tạo trên database đang dùng; backend chỉ kiểm tra cột, không xóa hoặc tự sửa bảng. Nếu database cũ thiếu cột, xử lý thông báo kiểm tra schema trước khi chạy.

Chuẩn bị hai tài khoản MEMBER đã xác minh, trạng thái `ACTIVE`: A gửi đề xuất, B là chủ bài. Dùng dữ liệu đăng nhập của chính bạn; dự án không tạo sẵn mật khẩu test. Khi cần duyệt bài, dùng ADMIN theo hướng dẫn Sprint 5.

1. B đăng một bài loại `EXCHANGE`; A đăng món muốn đem đổi. ADMIN duyệt cả hai thành `AVAILABLE`. Ghi lại ID thật.
2. Đăng nhập A, sao chép `accessToken`, bấm **Authorize**. Gửi `POST /api/v1/items/{itemId}/exchange-requests`, trong đó `itemId` là bài của B:

   ```json
   {
     "offeredItemId": 2,
     "compensationAmount": 0,
     "meetingLocation": "Thư viện UIT",
     "note": "Mình muốn đổi sách này."
   }
   ```

   Thay `2` bằng ID món của A. Response `201` có `requestId` và trạng thái `PENDING`.
3. Đổi Authorize sang JWT của B. Xem `GET /api/v1/me/exchange-requests?direction=RECEIVED`, sau đó `PUT /api/v1/exchange-requests/{requestId}/decision` với `{"accept":true}`. Response `200/ACCEPTED`; hai món chuyển `RESERVED`. Muốn từ chối dùng `{"accept":false}` khi đề xuất còn `PENDING`.
4. Một trong hai người gọi `PUT /api/v1/exchange-requests/{requestId}/cancellation` để thử hủy. Hai món của đề xuất `ACCEPTED` trở lại `AVAILABLE`.
5. A mở `POST /api/v1/conversations` với `{"itemId":1,"otherUserId":2}`; thay bằng ID bài B và ID tài khoản B thật. Response có `conversationId`. Gọi lại từ B với `otherUserId` là A sẽ lấy cùng hội thoại.
6. A gửi `POST /api/v1/conversations/{conversationId}/messages` với `{"messageType":"TEXT","content":"Chào bạn, mình hẹn trao đổi ở thư viện nhé."}`. B lấy lịch sử qua GET cùng đường dẫn, rồi PUT `/read-receipt` với `{"throughMessageId":1}`; thay `1` bằng ID tin thật. Thành công trả `204` không có body.

Swagger chỉ thử REST. Dùng đoạn JavaScript ở phần 4 hoặc WebSocket client của Postman để quan sát realtime.

## 2. Hợp đồng REST cho frontend

Mọi endpoint Sprint 6 cần `Authorization: Bearer <accessToken>`. Actor lấy từ JWT; client không gửi `senderId`, `receiverId` hoặc `reviewerId` để tự nhận quyền. Lỗi thống nhất: `{"message":"..."}`.

| Phương thức | Đường dẫn | Kết quả |
|---|---|---|
| POST | `/api/v1/items/{itemId}/exchange-requests` | Tạo đề xuất, `201` và chi tiết |
| GET | `/api/v1/me/exchange-requests` | Đề xuất của tôi; `direction=ALL/SENT/RECEIVED`, `status`, `page`, `size` |
| GET | `/api/v1/exchange-requests/{requestId}` | Chi tiết, chỉ hai người tham gia |
| PUT | `/api/v1/exchange-requests/{requestId}/decision` | Chủ bài chấp nhận/từ chối bằng `{"accept":true/false}` |
| PUT | `/api/v1/exchange-requests/{requestId}/cancellation` | Hủy, không cần body |
| POST | `/api/v1/conversations` | `{"itemId":...,"otherUserId":...}`; `201` mới, `200` đã có |
| GET | `/api/v1/me/conversations` | Hộp thư, `page`, `size`; có `unreadCount` |
| GET | `/api/v1/conversations/{conversationId}` | Chi tiết riêng tư |
| GET | `/api/v1/conversations/{conversationId}/messages` | Lịch sử, `afterId=0&size=20` |
| POST | `/api/v1/conversations/{conversationId}/messages` | Gửi TEXT/IMAGE, `201` và tin đã lưu |
| PUT | `/api/v1/conversations/{conversationId}/read-receipt` | `{"throughMessageId":...}`, trả `204` |

Danh sách đề xuất/hội thoại trả `{content,page,size,totalElements,totalPages}`. `page` từ 0–100000; `size` từ 1–50. Lịch sử tin trả `{content,hasMore,nextAfterId}`, sắp theo `messageId` tăng dần. Gọi tiếp với `afterId=nextAfterId` đến khi `hasMore=false`.

`400`: sai dữ liệu; `401`: JWT thiếu/hết hạn/tài khoản khóa; `403`: sai quyền thao tác; `404`: không tồn tại hoặc người ngoài truy cập tài nguyên riêng; `409`: trạng thái không phù hợp, trùng đề xuất hay xung đột đồng thời. Khi gặp `409`, tải lại trạng thái trước khi cho người dùng thử lại.

## 3. Luồng và ràng buộc nghiệp vụ

| Loại bài đích | Món đối ứng | Số tiền đề xuất |
|---|---|---|
| `GIVEAWAY` | `null` | Bằng 0 |
| `EXCHANGE` | Bắt buộc, thuộc người gửi, `AVAILABLE`, khác món đích | Bằng 0 |
| `SALE` | `null` | Lớn hơn 0; được thương lượng khác giá niêm yết. Bỏ trống dùng giá bài |

Tiền là VND nguyên, tối đa 12 chữ số. Không tự gửi đề xuất cho bài của mình. Món đối ứng có thể là một bài Tặng/Đổi/Bán của người gửi, miễn khả dụng. Không giới hạn cùng trường giữa hai thành viên. Giờ hẹn nếu gửi phải ở tương lai và kèm múi giờ, ví dụ `2026-11-01T14:00:00+07:00`.

```mermaid
stateDiagram-v2
    [*] --> PENDING: Gửi đề xuất
    PENDING --> ACCEPTED: Chủ bài chấp nhận
    PENDING --> REJECTED: Chủ bài từ chối
    PENDING --> CANCELLED: Hủy / món thay đổi / đề xuất khác được chọn
    ACCEPTED --> CANCELLED: Một bên hủy trước xác nhận hoàn tất
```

- Chấp nhận khóa các món theo ID tăng dần rồi khóa đề xuất, kiểm tra lại và cập nhật trong cùng transaction. Hai người không thể chấp nhận thành công hai giao dịch cùng giữ một món.
- Khi chấp nhận, cả món đích và món đem đổi chuyển `AVAILABLE → RESERVED`. Các đề xuất `PENDING` cạnh tranh có liên quan **một trong hai món** chuyển `CANCELLED`.
- Hủy `ACCEPTED` giải phóng món về `AVAILABLE`; không tự mở lại các đề xuất cạnh tranh đã bị hủy. Hủy lại `CANCELLED` là an toàn, trả `200`.
- Sửa nội dung, ẩn bài, thêm/xóa ảnh hoặc đổi ảnh bìa sẽ hủy đề xuất chờ liên quan để tránh duyệt nội dung cũ. Nếu thao tác bị từ chối, thay đổi database được rollback. Bài `RESERVED/COMPLETED` không được sửa/ẩn/đổi ảnh.
- Vẫn tối đa **6 ảnh bài đăng**. Luồng upload ảnh bài đăng của Sprint 5 giữ nguyên.
- `SENDER_CONFIRMED`, `RECEIVER_CONFIRMED`, `COMPLETED` đã có trong schema và có thể đọc/lọc nhưng Sprint 6 không cung cấp API tạo các trạng thái này. **Xác nhận hoàn tất hai phía, chuyển món `COMPLETED`, đánh giá uy tín và báo cáo thuộc Sprint 7.**

## 4. WebSocket cho Bình

Endpoint: local `ws://localhost:8080/ws/chat`; sau khi triển khai bản Sprint 6 lên Render là `wss://bookexchange-api.onrender.com/ws/chat`. Đây là **WebSocket JSON thuần**, không phải STOMP/SockJS, không có topic để tự subscribe.

Ngay sau khi kết nối, gửi frame xác thực:

```json
{"type":"AUTH","accessToken":"JWT_LAY_TU_LOGIN"}
```

Server phản hồi `{"type":"AUTHENTICATED","data":{"userId":123}}`. Chỉ sau phản hồi này mới coi kết nối sẵn sàng. Không gắn token vào URL, không gửi mật khẩu qua socket. Mọi thao tác lưu tin và đề xuất vẫn dùng REST.

| Frame từ server | `data` | Frontend xử lý |
|---|---|---|
| `AUTHENTICATED` | `userId` | Tải bù tin bằng REST từ ID cuối đã nhận |
| `MESSAGE_CREATED` | `messageId,conversationId,senderId,messageType,content,isRead,createdAt` | Cập nhật hội thoại tương ứng, chống trùng `messageId` |
| `MESSAGES_READ` | `conversationId,readerId,throughMessageId` | Cập nhật đã đọc các tin do mình gửi đến ID này |
| `EXCHANGE_UPDATED` | Chi tiết đề xuất vừa tạo/chấp nhận/từ chối/hủy | Tải lại danh sách đề xuất và trạng thái món |
| `PONG` | Không có | Phản hồi heartbeat `{"type":"PING"}` |

Sự kiện chỉ gửi đến hai người tham gia sau khi MySQL commit thành công. Đề xuất cạnh tranh bị hủy tự động hoặc do sửa bài cần được đồng bộ bằng tải lại danh sách; không cam kết có sự kiện riêng cho từng đề xuất đó.

Ví dụ gắn vào frontend Vite, sử dụng token đang có trong bộ nhớ:

```javascript
const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path, accessToken, method = "GET", body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || `HTTP ${response.status}`);
  return data;
}

function connectChat(accessToken, onEvent, onDisconnect) {
  const url = new URL("/ws/chat", API);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(url);
  let timer;
  ws.onopen = () => ws.send(JSON.stringify({ type: "AUTH", accessToken }));
  ws.onmessage = ({ data }) => {
    const event = JSON.parse(data);
    if (event.type === "AUTHENTICATED") {
      timer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send('{"type":"PING"}');
      }, 30000);
    }
    onEvent(event);
  };
  ws.onclose = ({ code }) => {
    clearInterval(timer);
    onDisconnect(code); // 1008: đăng nhập lại/kiểm tra quyền, tránh retry vô hạn.
  };
  return () => { clearInterval(timer); ws.close(); }; // gọi khi unmount/logout
}

// A gửi tin; không gửi senderId từ form.
const sent = await api(`/api/v1/conversations/${conversationId}/messages`,
  accessToken, "POST", { messageType: "TEXT", content: "Chào bạn!" });
// Gộp sent và MESSAGE_CREATED theo messageId, vì cả hai có thể đến cùng client.
```

Trong `.env` **frontend**, đặt `VITE_API_BASE_URL=http://localhost:8080` nếu backend chạy ở máy Bình, hoặc URL Render sau khi backend Sprint 6 đã được deploy. Không đưa khóa JWT ký, Brevo, MySQL hay `.env` backend vào frontend. `localhost` luôn là máy đang chạy trình duyệt.

Backend dùng `CORS_ORIGINS` cho cả REST và WebSocket. Thêm đúng origin frontend, ví dụ `http://localhost:5173,http://127.0.0.1:5173`. Nếu frontend chạy cổng khác thì thêm origin đó rồi khởi động lại. Không thêm path vào origin và không dùng `*`.

Mỗi tài khoản tối đa 5 socket; toàn instance tối đa 256; frame client tối đa 8 KiB, 60 frame/phút; phải AUTH trong khoảng 10 giây (kiểm tra định kỳ mỗi 5 giây). Không gửi frame nhị phân. JWT hết hạn, tài khoản bị khóa hoặc đổi mật khẩu sẽ không nhận tiếp dữ liệu riêng tư; login lại lấy token mới. Kết nối không hoạt động bị đóng sau 120 giây; gửi PING mỗi 30 giây.

Sau mất mạng/Render khởi động lại, kết nối lại với JWT còn hợp lệ, đợi `AUTHENTICATED`, tải bù từng hội thoại qua GET messages từ `messageId` cuối, đồng thời gộp sự kiện mới theo ID để không thiếu/trùng tin. Khi reconnect nên dùng backoff và dừng khi lỗi xác thực. Database là nguồn dữ liệu chính; socket không phải hàng đợi bền vững. Hub hiện phục vụ một instance, chưa có broker cho nhiều instance.

## 5. Tin nhắn và quyền riêng tư

- Hội thoại duy nhất theo `(item_id, min(userA,userB), max(userA,userB))`. Một bên phải là chủ bài. Người ngoài đọc/gửi/đánh dấu đã đọc nhận `404`.
- Chỉ tạo hội thoại mới cho bài khả dụng hoặc món đang giữ cho giao dịch giữa đúng hai người. Bài ẩn vẫn giữ lịch sử và cho hai thành viên tiếp tục trao đổi; không mở hội thoại mới qua bài ẩn.
- `TEXT`: tối đa 5000 ký tự, không được rỗng/chỉ khoảng trắng. `IMAGE`: nội dung là URL HTTPS tối đa 1000 ký tự, không có tài khoản hoặc fragment trong URL. Backend không tải URL và **chưa có endpoint upload ảnh chat**; dùng TEXT trước nếu chưa có nơi lưu ảnh.
- Hiển thị nội dung bằng text/React interpolation, không dùng `innerHTML`. Frontend cần xử lý ảnh tải lỗi và cân nhắc việc trình duyệt tải ảnh từ miền bên ngoài.
- Read receipt chỉ cập nhật tin của người kia trong đúng hội thoại; ID mốc phải tồn tại. Server không cung cấp API xem mật khẩu/email của người kia trong chat.

## 6. Kiểm chứng

Đã chạy **42 unit/security tests** và **26 nhóm kiểm tra tích hợp** trên MySQL cục bộ riêng, gồm 10 nhóm Sprint 6. Không dùng database Aiven thật hoặc gửi email thật trong bộ kiểm thử.

Các tình huống chính: hai người cùng chấp nhận một món; trao đổi đảo chiều cùng hai món; hủy giải phóng cả hai món; giá thương lượng; tự giao dịch; đề xuất trùng; sửa/ẩn/đổi ảnh làm đề xuất cũ mất hiệu lực; người ngoài truy cập chat; giả sender; cursor và đã đọc; handshake origin; JWT sai/thu hồi; sự kiện chỉ phát sau commit đến đúng hai người.

```powershell
.\mvnw.cmd -o -B -ntp package
```

`-o` dùng thư viện Maven đã tải; lần đầu nếu thiếu dependency, bỏ `-o` và cần mạng. Không cần cài Docker. Kiểm tra tích hợp cần một **MySQL test riêng** ở `127.0.0.1:13317`, root không mật khẩu, không dùng cấu hình này cho máy chủ thật:

```powershell
python -X utf8 scripts/integration_test.py --mysql "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" --java "C:\duong-dan-jdk\bin\java.exe"
```

Script tự tạo database test có tên ngẫu nhiên, chạy backend test ở `18083`, dùng SMTP nhận nội bộ không chuyển tiếp; giữ database test để kiểm tra, dừng backend test khi kết thúc. Kết quả ở `target/integration-results.json`. Người dùng chỉ thử Swagger không cần chạy script tích hợp này.
