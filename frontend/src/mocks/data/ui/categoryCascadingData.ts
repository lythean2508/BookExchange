import { CategoryNode } from '@/types';

export const mockCascadingCategories: CategoryNode[] = [
  {
    id: 'cat-books',
    name: 'Giáo trình & Sách học tập',
    shortName: 'Giáo trình',
    icon: '📖',
    children: [
      {
        id: 'sub-it',
        name: 'Công nghệ thông tin & Lập trình',
        shortName: 'CNTT',
        children: [
          { id: 'leaf-it003', name: 'Cấu trúc dữ liệu & Giải thuật', code: 'IT003' },
          { id: 'leaf-it004', name: 'Cơ sở dữ liệu & SQL', code: 'IT004' },
          { id: 'leaf-it002', name: 'Lập trình Hướng đối tượng (OOP)', code: 'IT002' },
          { id: 'leaf-it008', name: 'Lập trình Web & Di động', code: 'IT008' },
          { id: 'leaf-it005', name: 'Mạng máy tính & Hệ điều hành', code: 'IT005' },
          { id: 'leaf-ce001', name: 'Kiến trúc máy tính & Vi xử lý', code: 'CE001' },
          { id: 'leaf-cs106', name: 'Trí tuệ nhân tạo & Máy học', code: 'CS106' },
        ],
      },
      {
        id: 'sub-general',
        name: 'Đại cương & Toán - Lý - Đại số',
        shortName: 'Đại cương',
        children: [
          { id: 'leaf-ma001', name: 'Giải tích 1, 2, 3', code: 'MA001' },
          { id: 'leaf-ma003', name: 'Đại số tuyến tính', code: 'MA003' },
          { id: 'leaf-ph001', name: 'Vật lý đại cương 1 & 2', code: 'PH001' },
          { id: 'leaf-ma005', name: 'Xác suất & Thống kê toán', code: 'MA005' },
          { id: 'leaf-ch001', name: 'Hóa học đại cương', code: 'CH001' },
        ],
      },
      {
        id: 'sub-econ',
        name: 'Kinh tế – Quản trị kinh doanh',
        shortName: 'Kinh tế',
        children: [
          { id: 'leaf-ec001', name: 'Kinh tế vi mô & vĩ mô', code: 'EC001' },
          { id: 'leaf-ac001', name: 'Nguyên lý kế toán & Tài chính', code: 'AC001' },
          { id: 'leaf-mk001', name: 'Marketing căn bản & Quản trị', code: 'MK001' },
          { id: 'leaf-ba001', name: 'Quản trị học căn bản', code: 'BA001' },
          { id: 'leaf-ec003', name: 'Kinh tế lượng ứng dụng', code: 'EC003' },
        ],
      },
      {
        id: 'sub-lang',
        name: 'Ngoại ngữ & Luyện thi (IELTS, TOEIC)',
        shortName: 'Ngoại ngữ',
        children: [
          { id: 'leaf-toeic', name: 'Luyện thi TOEIC 450 - 750+' },
          { id: 'leaf-ielts', name: 'Luyện thi IELTS (Academic & General)' },
          { id: 'leaf-eng01', name: 'Tiếng Anh chuyên ngành kỹ thuật', code: 'ENG01' },
          { id: 'leaf-jp', name: 'Tiếng Nhật sơ cấp (N5 - N4)' },
          { id: 'leaf-kr', name: 'Tiếng Hàn giao tiếp sinh viên' },
        ],
      },
      {
        id: 'sub-soc',
        name: 'Khoa học Xã hội & Triết học',
        shortName: 'KH Xã hội',
        children: [
          { id: 'leaf-ll001', name: 'Triết học Mác - Lênin', code: 'LL001' },
          { id: 'leaf-ll002', name: 'Kinh tế chính trị Mác - Lênin', code: 'LL002' },
          { id: 'leaf-ll003', name: 'Chủ nghĩa xã hội khoa học', code: 'LL003' },
          { id: 'leaf-ll004', name: 'Lịch sử Đảng Cộng sản VN', code: 'LL004' },
          { id: 'leaf-ll005', name: 'Tư tưởng Hồ Chí Minh', code: 'LL005' },
          { id: 'leaf-pe001', name: 'Pháp luật đại cương', code: 'PE001' },
        ],
      },
      {
        id: 'sub-skills',
        name: 'Sách kỹ năng & Văn học',
        shortName: 'Kỹ năng',
        children: [
          { id: 'leaf-skill-comm', name: 'Kỹ năng giao tiếp & Thuyết trình' },
          { id: 'leaf-skill-time', name: 'Quản lý thời gian & Năng suất' },
          { id: 'leaf-lit', name: 'Tiểu thuyết & Văn học kinh điển' },
          { id: 'leaf-mind', name: 'Sách tư duy & Tâm lý học' },
        ],
      },
      {
        id: 'sub-slides',
        name: 'Tài liệu in & Slide môn học',
        shortName: 'Slide in',
        children: [
          { id: 'leaf-exam-prep', name: 'Đề thi & Đáp án các năm (UIT, HCMUT, HCMUS)' },
          { id: 'leaf-slide-a4', name: 'Trọn bộ Slide in màu A4 chuyên ngành' },
          { id: 'leaf-cheatsheet', name: 'Sổ tay công thức tóm tắt Toán - Lý - Hóa' },
        ],
      },
    ],
  },
  {
    id: 'cat-drawing',
    name: 'Dụng cụ vẽ & Thí nghiệm',
    shortName: 'Dụng cụ vẽ',
    icon: '📐',
    children: [
      {
        id: 'sub-arch',
        name: 'Kiến trúc & Mỹ thuật',
        shortName: 'Kiến trúc',
        children: [
          { id: 'leaf-board', name: 'Bảng vẽ kỹ thuật A1, A2, A3' },
          { id: 'leaf-pen-marker', name: 'Bộ bút chì kỹ thuật & Marker Touch' },
          { id: 'leaf-ruler-t', name: 'Thước chữ T, Eke, Thước cuộn định tỉ lệ' },
          { id: 'leaf-color', name: 'Hộp màu nước, Cọ vẽ & Giấy Canson' },
        ],
      },
      {
        id: 'sub-lab',
        name: 'Thí nghiệm & Y sinh',
        shortName: 'Thí nghiệm',
        children: [
          { id: 'leaf-blouse', name: 'Áo Blouse trắng thực hành sinh viên' },
          { id: 'leaf-goggles', name: 'Kính bảo hộ & Găng tay phòng lab' },
          { id: 'leaf-pipette', name: 'Dụng cụ thí nghiệm Hóa học cơ bản' },
        ],
      },
      {
        id: 'sub-kits',
        name: 'Kit thí nghiệm & Điện tử',
        shortName: 'Kit thí nghiệm',
        children: [
          { id: 'leaf-arduino', name: 'Kit Arduino Uno / Nano & Cảm biến' },
          { id: 'leaf-esp32', name: 'Kit phát triển ESP32 / STM32' },
          { id: 'leaf-multimeter', name: 'Đồng hồ vạn năng & Mỏ hàn thiếc' },
        ],
      },
    ],
  },
  {
    id: 'cat-electronics',
    name: 'Thiết bị điện tử & Máy tính',
    shortName: 'Điện tử',
    icon: '💻',
    children: [
      {
        id: 'sub-calc',
        name: 'Máy tính cầm tay Casio',
        shortName: 'Casio',
        children: [
          { id: 'leaf-casio-580', name: 'Casio fx-580VN X' },
          { id: 'leaf-casio-880', name: 'Casio fx-880BTG' },
          { id: 'leaf-casio-570', name: 'Casio fx-570VN Plus' },
          { id: 'leaf-vinacal', name: 'Vinacal 680EX Plus' },
        ],
      },
      {
        id: 'sub-pc-parts',
        name: 'Linh kiện Laptop & Máy tính',
        shortName: 'Linh kiện',
        children: [
          { id: 'leaf-ram', name: 'Thanh RAM Laptop DDR4 / DDR5 (8GB, 16GB)' },
          { id: 'leaf-ssd', name: 'Ổ cứng SSD NVMe / SATA (256GB, 512GB)' },
          { id: 'leaf-hub', name: 'Hub chuyển đổi Type-C đa năng' },
          { id: 'leaf-stand', name: 'Giá đỡ tản nhiệt Laptop nhôm' },
        ],
      },
      {
        id: 'sub-peripherals',
        name: 'Chuột, Bàn phím & Phụ kiện',
        shortName: 'Phụ kiện',
        children: [
          { id: 'leaf-mouse', name: 'Chuột không dây Silent sinh viên' },
          { id: 'leaf-keyboard', name: 'Bàn phím cơ mini / TKL' },
          { id: 'leaf-headphones', name: 'Tai nghe chụp tai chống ồn học tập' },
          { id: 'leaf-charger', name: 'Củ sạc nhanh GaN 65W & Dây dù Type-C' },
        ],
      },
    ],
  },
  {
    id: 'cat-dorm',
    name: 'Đồ dùng KTX & Đời sống',
    shortName: 'Đồ KTX',
    icon: '🛋️',
    children: [
      {
        id: 'sub-cooling',
        name: 'Làm mát & Thiết bị điện phòng',
        shortName: 'Làm mát',
        children: [
          { id: 'leaf-fan-desk', name: 'Quạt để bàn mini tích điện' },
          { id: 'leaf-fan-stand', name: 'Quạt đứng Senko / Asia' },
          { id: 'leaf-kettle', name: 'Ấm đun siêu tốc inox 1.8L' },
          { id: 'leaf-cooker', name: 'Nồi lẩu / Nồi cơm điện mini 1L' },
        ],
      },
      {
        id: 'sub-furniture',
        name: 'Bàn ghế & Đồ gỗ KTX',
        shortName: 'Bàn ghế',
        children: [
          { id: 'leaf-desk-fold', name: 'Bàn học gấp gọn chân thang' },
          { id: 'leaf-chair-fold', name: 'Ghế tựa lưng gập sinh viên' },
          { id: 'leaf-shelf', name: 'Kệ sách mini lắp ráp để bàn' },
          { id: 'leaf-storage-box', name: 'Hộp / Thùng nhựa chứa đồ có nắp' },
        ],
      },
      {
        id: 'sub-bedding',
        name: 'Nệm gối & Vật dụng cá nhân',
        shortName: 'Nệm gối',
        children: [
          { id: 'leaf-mattress', name: 'Nệm topper gấp 3 bông ép KTX' },
          { id: 'leaf-pillow', name: 'Gối hơi & Vỏ ga trải giường' },
          { id: 'leaf-hangers', name: 'Móc áo nhôm & Dây phơi đồ KTX' },
        ],
      },
    ],
  },
  {
    id: 'cat-vehicle',
    name: 'Xe cộ & Di chuyển sinh viên',
    shortName: 'Xe cộ',
    icon: '🚲',
    children: [
      {
        id: 'sub-bicycle',
        name: 'Xe đạp & Xe điện',
        shortName: 'Xe đạp',
        children: [
          { id: 'leaf-bike-city', name: 'Xe đạp mini di chuyển nội khu ĐHQG' },
          { id: 'leaf-bike-sport', name: 'Xe đạp thể thao / Fixed gear' },
          { id: 'leaf-ebike', name: 'Xe đạp điện pin Lithium' },
        ],
      },
      {
        id: 'sub-motorbike',
        name: 'Xe máy số & Phụ kiện',
        shortName: 'Xe máy',
        children: [
          { id: 'leaf-wave', name: 'Xe Wave Alpha / Sirius lướt' },
          { id: 'leaf-helmet', name: 'Mũ bảo hiểm 3/4 chính hãng' },
          { id: 'leaf-lock', name: 'Khóa chữ U & Khóa đĩa chống trộm' },
          { id: 'leaf-raincoat', name: 'Áo mưa cánh dơi sinh viên' },
        ],
      },
    ],
  },
  {
    id: 'cat-fashion',
    name: 'Thời trang & Phụ kiện cá nhân',
    shortName: 'Thời trang',
    icon: '👕',
    children: [
      {
        id: 'sub-uniform',
        name: 'Đồng phục & Áo trường',
        shortName: 'Đồng phục',
        children: [
          { id: 'leaf-pe-uit', name: 'Áo thể dục ĐHQG / UIT / HCMUT' },
          { id: 'leaf-youth-union', name: 'Áo Đoàn thanh niên xanh' },
          { id: 'leaf-jacket', name: 'Áo khoác gió sinh viên' },
        ],
      },
      {
        id: 'sub-bags',
        name: 'Balo, Túi xách & Giày dép',
        shortName: 'Balo',
        children: [
          { id: 'leaf-backpack', name: 'Balo đựng Laptop 15.6 inch chống nước' },
          { id: 'leaf-tote', name: 'Túi tote vải canvas đi học' },
          { id: 'leaf-sneaker', name: 'Giày thể thao sinh viên' },
        ],
      },
    ],
  },
  {
    id: 'cat-eco-free',
    name: 'Góc Cho Tặng 0đ',
    shortName: 'Tặng 0đ',
    icon: '🤝',
    badge: '0đ',
    isEco: true,
    children: [
      {
        id: 'sub-free-books',
        name: 'Sách & Giáo trình tặng 0đ',
        shortName: 'Sách 0đ',
        children: [
          { id: 'leaf-free-textbooks', name: 'Giáo trình & Bài tập các khóa trước' },
          { id: 'leaf-free-notes', name: 'Tập ghi chú & Vở viết chưa dùng' },
          { id: 'leaf-free-manga', name: 'Truyện tranh & Sách đọc giải trí' },
        ],
      },
      {
        id: 'sub-free-dorm',
        name: 'Đồ KTX & Gia dụng tặng 0đ',
        shortName: 'Đồ KTX 0đ',
        children: [
          { id: 'leaf-free-hangers', name: 'Móc áo, Kẹp phơi đồ KTX' },
          { id: 'leaf-free-baskets', name: 'Rổ nhựa & Kệ mini để đồ' },
          { id: 'leaf-free-cups', name: 'Ly tách & Hộp đựng thực phẩm' },
        ],
      },
      {
        id: 'sub-free-stationery',
        name: 'Văn phòng phẩm & Khác 0đ',
        shortName: 'VPP 0đ',
        children: [
          { id: 'leaf-free-pens', name: 'Bút viết, Bút dạ quang, Thước kẻ' },
          { id: 'leaf-free-paper', name: 'Giấy in A4 & Bìa kiếng' },
          { id: 'leaf-free-cables', name: 'Dây cáp sạc & Jack nối cũ' },
        ],
      },
    ],
  },
  {
    id: 'cat-other',
    name: 'Khác & Tổng hợp',
    shortName: 'Khác',
    icon: '⋯',
    children: [
      {
        id: 'sub-other-general',
        name: 'Vật dụng học tập tổng hợp',
        shortName: 'Tổng hợp',
        children: [
          { id: 'leaf-other-misc', name: 'Đồ dùng học tập chưa phân loại' },
          { id: 'leaf-other-decor', name: 'Đồ trang trí bàn học KTX' },
        ],
      },
    ],
  },
];
