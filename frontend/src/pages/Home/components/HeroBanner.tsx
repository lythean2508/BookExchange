import { ArrowUpRight, Leaf, Search, Plus } from 'lucide-react';
import type { HeroBannerProps } from '@/types';

import { BearExchange } from './BearExchange';

export function HeroBanner({
  onSearchCourseCode,
  onExploreFreeCorner,
  onCreateListing,
}: HeroBannerProps) {
  return (
    <section className="relative grid lg:grid-cols-[1.1fr_1fr] items-center overflow-hidden rounded-3xl border border-[#E4DAC9] bg-[#F1EBDD]">
      <div className="p-7 sm:p-10 lg:p-12 z-10">
        <p className="ui-eyebrow flex items-center gap-2">
          <Leaf size={15} /> DÙNG TIẾP ĐỒ TỐT · KẾT NỐI BẠN MỚI
        </p>
        <h1 className="text-[32px] sm:text-[43px] lg:text-[47px] font-bold leading-[1.3] tracking-[-0.045em] mt-5">
          Đồ cũ của bạn.
          <br />
          <span className="text-[#34624B]">Khởi đầu mới cho ai đó.</span>
        </h1>
        <p className="mt-5 text-sm sm:text-[15px] leading-relaxed max-w-md text-[#6A6357]">
          Trao đổi giáo trình, pass lại đồ học tập hoặc gửi tặng một món đồ. Tìm
          người cần ngay trong cộng đồng sinh viên.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={onSearchCourseCode}
            type="button"
            className="ui-button ui-button-primary"
          >
            <Search size={17} /> Khám phá đồ học tập
          </button>
          <button
            onClick={onCreateListing}
            type="button"
            className="ui-button ui-button-outline"
          >
            <Plus size={17} /> Đăng tin miễn phí
          </button>
        </div>
        <button
          onClick={onExploreFreeCorner}
          type="button"
          className="ui-text-link mt-6 text-[#34624B]"
        >
          Ghé góc tặng 0đ <ArrowUpRight size={16} />
        </button>
      </div>
      <BearExchange />
    </section>
  );
}
export default HeroBanner;
