import { Link } from 'react-router-dom';
import { Leaf, MapPin, MessageCircle, ArrowUpRight } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { ROUTES } from '@/constants/routes';

export function Footer() {
  return (
    <footer className="border-t border-border-card bg-[#F2EDE4] mt-auto">
      <div className="page-container py-10 sm:py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr] gap-8 lg:gap-12">
          <div>
            <Link to={ROUTES.HOME} aria-label="UniPass — Trang chủ">
              <BrandMark />
            </Link>
            <p className="mt-4 text-xs leading-7 text-text-muted max-w-xs">
              Trao đổi sách và đồ dùng học tập.
              <br />
              Để mỗi món đồ được dùng thêm một lần nữa.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold mb-4">Khám phá UniPass</h2>
            <nav
              className="flex flex-col gap-3 text-xs text-text-muted"
              aria-label="Điều hướng chân trang"
            >
              <Link to={ROUTES.POSTS.LIST} className="hover:text-brand-700">
                Chợ đồ học tập
              </Link>
              <Link
                to={`${ROUTES.POSTS.LIST}?type=GIVEAWAY`}
                className="hover:text-brand-700"
              >
                Góc tặng 0đ
              </Link>
              <Link
                to={`${ROUTES.POSTS.LIST}?type=EXCHANGE`}
                className="hover:text-brand-700"
              >
                Trao đổi đồ dùng
              </Link>
              <Link to={ROUTES.POSTS.CREATE} className="ui-text-link !text-xs">
                Đăng một món đồ <ArrowUpRight size={13} />
              </Link>
            </nav>
          </div>
          <section id="safe-rules" aria-labelledby="safe-rules-title">
            <h2 id="safe-rules-title" className="text-sm font-semibold mb-4">
              Trao đổi an toàn, ngay gần bạn
            </h2>
            <ul className="text-xs text-text-muted space-y-3 leading-relaxed">
              <li className="flex gap-2">
                <MapPin size={15} className="shrink-0 text-secondary-600" /> Hẹn
                gặp ở trường hoặc nơi công cộng.
              </li>
              <li className="flex gap-2">
                <MessageCircle
                  size={15}
                  className="shrink-0 text-secondary-600"
                />{' '}
                Thống nhất tình trạng, giá và điểm hẹn trước.
              </li>
              <li className="flex gap-2">
                <Leaf size={15} className="shrink-0 text-secondary-600" /> Kiểm
                tra đồ trực tiếp trước khi xác nhận.
              </li>
            </ul>
          </section>
        </div>
        <div className="mt-8 pt-5 border-t border-[#DFD6C9] flex flex-wrap items-center justify-between gap-3 text-[10px] text-text-muted">
          <span>UniPass · Đồ án của Lý Thế An & Nguyễn Huy Bình · UIT</span>
          <span>Ít lãng phí hơn. Nhiều kết nối hơn.</span>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
