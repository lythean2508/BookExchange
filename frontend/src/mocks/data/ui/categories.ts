import { MainCategory } from '@/types';
export * from './header';

export const mockMainCategories: MainCategory[] = [
  {
    id: 'cat-books',
    name: 'Giáo trình & Sách ôn thi',
    icon: 'book-open',
    slug: 'giao-trinh-sach-on-thi',
    hasDropdown: true,
    groups: [
      {
        id: 'group-general',
        groupName: 'Đại cương & Cơ sở ngành',
        accentColor: '#D35400',
        items: [
          { id: 'sub-ma001', name: 'Giải tích 1, 2, 3', code: 'MA001', slug: 'giai-tich' },
          { id: 'sub-ma003', name: 'Đại số tuyến tính', code: 'MA003', slug: 'dai-so-tuyen-tinh' },
          { id: 'sub-ph001', name: 'Vật lý đại cương 1 & 2', code: 'PH001', slug: 'vat-ly-dai-cuong' },
          { id: 'sub-ma005', name: 'Xác suất & Thống kê toán', code: 'MA005', slug: 'xac-suat-thong-ke' },
          { id: 'sub-ll001', name: 'Triết học Mác - Lênin & Pháp luật', code: 'LL001', slug: 'triet-hoc-phap-luat' },
        ],
      },
      {
        id: 'group-it',
        groupName: 'CNTT & Phần mềm',
        accentColor: '#1E824C',
        items: [
          { id: 'sub-it003', name: 'Cấu trúc dữ liệu & Giải thuật', code: 'IT003', slug: 'ctdl-giai-thuat' },
          { id: 'sub-it002', name: 'Lập trình hướng đối tượng (OOP)', code: 'IT002', slug: 'lap-trinh-oop' },
          { id: 'sub-it004', name: 'Hệ quản trị Cơ sở dữ liệu', code: 'IT004', slug: 'co-so-du-lieu' },
          { id: 'sub-it005', name: 'Mạng máy tính & Truyền thông', code: 'IT005', slug: 'mang-may-tinh' },
          { id: 'sub-ce001', name: 'Kiến trúc máy tính & Vi xử lý', code: 'CE001', slug: 'kien-truc-may-tinh' },
        ],
      },
      {
        id: 'group-econ-lang',
        groupName: 'Kinh tế & Ngoại ngữ',
        accentColor: '#8E44AD',
        items: [
          { id: 'sub-ec001', name: 'Kinh tế vi mô & vĩ mô', code: 'EC001', slug: 'kinh-te-vi-mo-vi-mo' },
          { id: 'sub-ac001', name: 'Nguyên lý kế toán & Tài chính', code: 'AC001', slug: 'nguyen-ly-ke-toan' },
          { id: 'sub-eng01', name: 'Luyện thi TOEIC / IELTS sinh viên', slug: 'luyen-thi-toeic-ielts' },
          { id: 'sub-eng02', name: 'Tiếng Anh chuyên ngành kỹ thuật', code: 'ENG01', slug: 'tieng-anh-chuyen-nganh' },
          { id: 'sub-mk001', name: 'Marketing căn bản & Quản trị', code: 'MK001', slug: 'marketing-can-ban' },
        ],
      },
    ],
  },
  {
    id: 'cat-arch',
    name: 'Dụng cụ vẽ & Kiến trúc',
    icon: 'ruler',
    slug: 'dung-cu-ve-kien-truc',
    hasDropdown: true,
    groups: [
      {
        id: 'group-boards',
        groupName: 'Bảng vẽ & Giấy chuyên dụng',
        accentColor: '#E67E22',
        items: [
          { id: 'sub-board-a3', name: 'Bảng vẽ kỹ thuật A3 / A2 / A1', slug: 'bang-ve-ky-thuat' },
          { id: 'sub-paper-canson', name: 'Giấy vẽ Canson, Roki, Màu nước', slug: 'giay-ve-chuyen-dung' },
          { id: 'sub-tube-bag', name: 'Túi đựng bản vẽ & Ống đựng đồ án', slug: 'tui-dung-ban-ve' },
        ],
      },
      {
        id: 'group-rulers',
        groupName: 'Dụng cụ đo đạc & Thước kẻ',
        accentColor: '#2980B9',
        items: [
          { id: 'sub-t-ruler', name: 'Bộ thước chữ T, Eke, Thước tỷ lệ', slug: 'thuoc-t-eke' },
          { id: 'sub-compass', name: 'Compa kỹ thuật & Bộ đầu chì kim', slug: 'compa-ky-thuat' },
          { id: 'sub-curve-ruler', name: 'Thước cong Pháp & Thước hình học', slug: 'thuoc-cong-hinh-hoc' },
        ],
      },
      {
        id: 'group-pens-colors',
        groupName: 'Bút vẽ, Màu & Dụng cụ mô hình',
        accentColor: '#27AE60',
        items: [
          { id: 'sub-pen-micron', name: 'Bút kim kỹ thuật Artline / Micron', slug: 'but-kim-ky-thuat' },
          { id: 'sub-knife-mat', name: 'Dao rọc giấy mô hình & Thảm cắt A3', slug: 'dao-roc-tham-cat' },
          { id: 'sub-marker-touch', name: 'Bộ màu Marker Touchliit / Màu Gouache', slug: 'mau-marker-gouache' },
        ],
      },
    ],
  },
  {
    id: 'cat-lab',
    name: 'Linh kiện & Kit thí nghiệm',
    icon: 'cpu',
    slug: 'linh-kien-kit-thi-nghiem',
    hasDropdown: true,
    groups: [
      {
        id: 'group-kits',
        groupName: 'Kit Vi điều khiển & Phát triển',
        accentColor: '#1E824C',
        items: [
          { id: 'sub-kit-arduino', name: 'Kit Arduino Uno R3 / Mega 2560', slug: 'kit-arduino' },
          { id: 'sub-kit-esp', name: 'ESP32, ESP8266 Wi-Fi & Bluetooth', slug: 'kit-esp32-esp8266' },
          { id: 'sub-kit-pi', name: 'Raspberry Pi 3 / 4 & Phụ kiện nguồn', slug: 'raspberry-pi' },
          { id: 'sub-kit-stm32', name: 'Kit học STM32 ARM Cortex', slug: 'kit-stm32' },
        ],
      },
      {
        id: 'group-sensors',
        groupName: 'Cảm biến & Module chức năng',
        accentColor: '#D35400',
        items: [
          { id: 'sub-sensor-env', name: 'Cảm biến siêu âm, nhiệt độ, độ ẩm DHT', slug: 'cam-bien-dht-sieu-am' },
          { id: 'sub-mod-relay', name: 'Module Relay, Còi báo & Nguồn DC', slug: 'module-relay-nguon' },
          { id: 'sub-screen-lcd', name: 'Màn hình LCD 1602 / OLED 0.96 inch', slug: 'man-hinh-lcd-oled' },
          { id: 'sub-mod-rfid', name: 'Module RFID & Cảm biến vân tay', slug: 'module-rfid-van-tay' },
        ],
      },
      {
        id: 'group-tools',
        groupName: 'Dụng cụ đo kiểm & Linh kiện rời',
        accentColor: '#3498DB',
        items: [
          { id: 'sub-meter-vom', name: 'Đồng hồ VOM vạn năng số cầm tay', slug: 'dong-ho-vom' },
          { id: 'sub-soldering', name: 'Mỏ hàn chì nhiệt & Hút thiếc mini', slug: 'mo-han-chi-hut-thiec' },
          { id: 'sub-breadboard', name: 'Breadboard test & Dây cắm đực - cái', slug: 'breadboard-day-cam' },
          { id: 'sub-components-box', name: 'Hộp trở, tụ điện, LED, transistor', slug: 'hop-linh-kien-roi' },
        ],
      },
    ],
  },
  {
    id: 'cat-casio',
    name: 'Máy tính Casio & Thiết bị',
    icon: 'calculator',
    slug: 'may-tinh-casio-thiet-bi',
    hasDropdown: true,
    groups: [
      {
        id: 'group-casio',
        groupName: 'Máy tính khoa học Casio',
        accentColor: '#2C3E50',
        items: [
          { id: 'sub-fx580', name: 'Casio fx-580VN X (Bitex chính hãng)', slug: 'casio-fx-580vn-x' },
          { id: 'sub-fx570plus', name: 'Casio fx-570VN Plus (New Edition)', slug: 'casio-fx-570vn-plus' },
          { id: 'sub-fx570es', name: 'Casio fx-570ES Plus sinh viên', slug: 'casio-fx-570es-plus' },
          { id: 'sub-battery', name: 'Nắp trượt bảo vệ & Pin cúc áo thay thế', slug: 'phu-kien-pin-casio' },
        ],
      },
      {
        id: 'group-storage',
        groupName: 'Thiết bị lưu trữ & Mạng KTX',
        accentColor: '#D35400',
        items: [
          { id: 'sub-usb', name: 'USB 32GB / 64GB Kingston, SanDisk', slug: 'usb-luu-tru' },
          { id: 'sub-hdd-ssd', name: 'Ổ cứng di động HDD / SSD 500GB - 1TB', slug: 'o-cung-di-dong' },
          { id: 'sub-lan-cable', name: 'Cáp mạng LAN RJ45 bấm sẵn 2m / 5m', slug: 'cap-mang-lan-rj45' },
          { id: 'sub-wifi-router', name: 'Bộ phát Wi-Fi mini cho phòng KTX', slug: 'bo-phat-wifi-ktx' },
        ],
      },
      {
        id: 'group-accessories',
        groupName: 'Phụ kiện máy tính sinh viên',
        accentColor: '#16A085',
        items: [
          { id: 'sub-mouse-silent', name: 'Chuột không dây Silent chống ồn KTX', slug: 'chuot-khong-day-silent' },
          { id: 'sub-keyboard', name: 'Bàn phím cơ mini / Bàn phím số rời', slug: 'ban-phim-co-mini' },
          { id: 'sub-laptop-stand', name: 'Giá đỡ laptop nhôm tản nhiệt KTX', slug: 'gia-do-laptop-nhom' },
          { id: 'sub-headphone', name: 'Tai nghe chụp tai / Jack 3.5mm học tập', slug: 'tai-nghe-jack-35' },
        ],
      },
    ],
  },
  {
    id: 'cat-dorm',
    name: 'Đồ dùng phòng trọ & KTX',
    icon: 'armchair',
    slug: 'do-dung-phong-tro-ktx',
    hasDropdown: true,
    groups: [
      {
        id: 'group-study',
        groupName: 'Góc học tập & Bàn ghế',
        accentColor: '#D35400',
        items: [
          { id: 'sub-fold-table', name: 'Bàn học gấp chân sắt KTX sinh viên', slug: 'ban-hoc-gap-ktx' },
          { id: 'sub-floor-chair', name: 'Ghế bệt tựa lưng Tatami chống mỏi', slug: 'ghe-bet-tatami' },
          { id: 'sub-led-lamp', name: 'Đèn bàn LED chống cận tích điện', slug: 'den-hoc-led-chong-can' },
          { id: 'sub-mini-shelf', name: 'Kệ sách để bàn mini tháo lắp', slug: 'ke-sach-de-ban-mini' },
        ],
      },
      {
        id: 'group-sleep',
        groupName: 'Nghỉ ngơi & Đồ cá nhân',
        accentColor: '#27AE60',
        items: [
          { id: 'sub-mattress', name: 'Nệm gấp sinh viên PE / Bông ép', slug: 'nem-gap-sinh-vien' },
          { id: 'sub-mosquito-net', name: 'Màn chụp chống muỗi KTX thông minh', slug: 'man-chup-chong-muoi' },
          { id: 'sub-mini-fan', name: 'Quạt sạc mini / Quạt kẹp đầu giường KTX', slug: 'quat-sac-mini-ktx' },
          { id: 'sub-summer-blanket', name: 'Gối chữ U & Chăn hè mỏng KTX', slug: 'chan-goi-mua-he' },
        ],
      },
      {
        id: 'group-living',
        groupName: 'Đồ sinh hoạt & Tiện ích KTX',
        accentColor: '#8E44AD',
        items: [
          { id: 'sub-kettle', name: 'Ấm siêu tốc mini 1.5L / 1.8L', slug: 'am-sieu-toc-mini' },
          { id: 'sub-shoe-rack', name: 'Kệ để giày dép 4 - 5 tầng tháo lắp', slug: 'ke-giay-dep-thao-lap' },
          { id: 'sub-hangers', name: 'Móc treo quần áo & Giỏ đựng đồ giặt', slug: 'moc-treo-gio-giat' },
          { id: 'sub-cloth-wardrobe', name: 'Tủ vải sinh viên khung sắt bền chắc', slug: 'tu-vai-khung-sat' },
        ],
      },
    ],
  },
  {
    id: 'cat-urgent',
    name: 'Pass gấp 24h',
    icon: 'zap',
    slug: 'pass-gap-24h',
    hasDropdown: false,
    isHot: true,
  },
];
