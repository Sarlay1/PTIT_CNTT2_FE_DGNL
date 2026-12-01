# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 03
- **Họ tên: Đỗ Tiến Đạt**
- **Lớp:CNTT2**
- **Link repository:https://github.com/Sarlay1/PTIT_CNTT2_FE_DGNL**
- **Hệ điều hành (Windows/macOS):**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [ ] 4.1.1. Bố cục trang
- [ ] 4.1.2. Bảng sản phẩm
- [ ] 4.1.3. Định dạng dữ liệu
- [ ] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin.

- [ ] 4.2.1. Tải danh sách
- [ ] 4.2.2. Form thêm sản phẩm
- [ ] 4.2.3. Gửi form
- [ ] 4.2.4. Sửa sản phẩm
- [ ] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API bằng `npm run api:cham` và mở trang danh sách đang dùng hook
   `src/ai/useProductSearch_ai.js`.
2. Nhập `dien`, chờ request tìm kiếm này bắt đầu (xem Network trong DevTools).
3. Trước khi request `dien` trả về, đổi ô tìm kiếm thành `laptop`.
4. Chờ cả hai request hoàn tất.

```

Kết quả hiển thị:

```text
Danh sách `laptop` có thể hiện trước, nhưng sau đó bị thay bằng kết quả `dien`
khi request chậm hoàn tất. Test tái hiện cùng thứ tự response trong
`src/hooks/useProductSearch.test.jsx`.

```

Kết quả đúng:

```text
Danh sách cuối cùng chỉ chứa kết quả khớp từ khoá mới nhất là `laptop`; kết quả
của request `dien` cũ không được phép ghi đè.

```

#### b) Vì sao hook hiển thị sai

Hook AI không huỷ request cũ và mỗi response gọi `setData` khi hoàn tất. Vì vậy,
nếu request cũ trả về sau request mới, dữ liệu cũ sẽ ghi đè kết quả mới; hook cũng
không kiểm tra response có còn tương ứng với tham số hiện tại hay không.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | “Đọc đề PDF để làm mục 4.3 và hướng dẫn phần còn lại.” | Hook tìm kiếm có debounce, hủy request cũ và cập nhật trạng thái; `techzone_admin/src/hooks/useProductSearch.js` | Sửa | Giữ cách dùng `AbortController`, bổ sung cờ hiệu lực để bỏ qua response cũ và chỉ gửi query sau debounce 300 ms. | `npx vitest run`: test hook xác nhận debounce, request cũ bị abort và response cũ không ghi đè; đã build Vite thành công. |
| 2 | “Tại sao bạn không giúp tôi hoàn thiện nốt?” | Bổ sung kiểm thử tái hiện thứ tự response sai của hook AI; `techzone_admin/src/hooks/useProductSearch.test.jsx` | Giữ | Cần có bằng chứng tái hiện lỗi gốc và giải thích được vì sao kết quả cũ ghi đè kết quả mới. | `npx vitest run`: test cho hook AI xác nhận laptop hiện trước nhưng response `dien` về muộn thay thế dữ liệu; test hook đã sửa xác nhận điều đó không xảy ra. |

## Ghi chú (không tính điểm)

Từ khoá chỉ có khoảng trắng được trim thành rỗng và không gửi tham số `q`.
`page` không phải số nguyên dương được chuẩn hoá về trang 1; nếu `page` lớn hơn
tổng số trang thì URL được điều chỉnh về trang cuối sau khi API trả `total`.
