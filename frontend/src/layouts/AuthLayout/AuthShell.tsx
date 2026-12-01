import { Link } from 'react-router-dom';
import { ArrowLeft, Leaf, ArrowRightLeft, MapPin } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { ROUTES } from '@/constants/routes';
import type { AuthShellProps } from '@/types/ui/primitives';

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="auth-page">
      <header className="page-container auth-topbar">
        <Link to={ROUTES.HOME} aria-label="UniPass — Trang chủ">
          <BrandMark />
        </Link>
        <Link className="ui-text-link" to={ROUTES.HOME}>
          <ArrowLeft size={16} /> Về trang chủ
        </Link>
      </header>
      <div className="auth-shell">
        <aside className="auth-story">
          <p className="ui-eyebrow">CÙNG NHAU DÙNG TIẾP</p>
          <h2>
            Món đồ bạn đã dùng.
            <br />
            <span>Điều mới ai đó cần.</span>
          </h2>
          <p>
            Một cuốn sách, chiếc máy tính hay bộ dụng cụ học tập có thể bắt đầu
            hành trình mới cùng một người bạn khác.
          </p>
          <img
            src="/campus-books.svg"
            alt=""
            aria-hidden="true"
            className="auth-illustration"
          />
          <div className="auth-values">
            <span>
              <Leaf size={17} /> Bớt lãng phí
            </span>
            <span>
              <ArrowRightLeft size={17} /> Thêm kết nối
            </span>
            <span>
              <MapPin size={17} /> Gặp trực tiếp
            </span>
          </div>
        </aside>
        <section className="auth-form-panel">
          <div className="auth-form-content">{children}</div>
        </section>
      </div>
      <p className="auth-footnote">
        UniPass · Nền tảng trao đổi sách và đồ dùng học tập dành cho sinh viên.
      </p>
    </main>
  );
}
