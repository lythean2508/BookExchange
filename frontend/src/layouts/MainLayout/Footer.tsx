import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { MeetingSafetyRules } from '@/components/common/MeetingSafetyRules';
import { BrandMark } from '@/components/ui/BrandMark';

export function Footer() {
  const location = useLocation();
  const safetySection = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = safetySection.current;
    if (section && location.hash === `#${section.id}`) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    }
  }, [location]);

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
          <section ref={safetySection} id="safe-rules" tabIndex={-1} aria-labelledby="safe-rules-title">
            <h2 id="safe-rules-title" className="text-sm font-semibold mb-4">
              Trao đổi an toàn, ngay gần bạn
            </h2>
            <MeetingSafetyRules />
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
