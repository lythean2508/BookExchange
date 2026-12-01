import type {PostFilterSidebarProps} from '../../types';
import {useItemCatalog} from '../../hooks';
export function PostFilterSidebar({filters,onChangeType,onToggleCampus,onCourseCodeChange,onSelectPriceRange,onSelectConditionRange,onResetFilters,courseInputRef}:PostFilterSidebarProps){
 const {data:catalog}=useItemCatalog();const field='w-full border rounded-xl p-2 bg-white mt-1';
 return <aside aria-label="Bộ lọc nâng cao" className="bg-white rounded-2xl border p-5 space-y-5">
  <h2 className="font-bold">Bộ lọc tìm kiếm</h2>
  <label className="block text-sm">Hình thức<select className={field} value={filters.type} onChange={e=>onChangeType(e.target.value as typeof filters.type)}><option value="ALL">Tất cả</option><option value="GIVEAWAY">Tặng 0đ</option><option value="EXCHANGE">Đổi ngang</option><option value="SALE">Bán lại</option></select></label>
  <label className="block text-sm">Cơ sở<select className={field} value={filters.campuses[0]||''} onChange={e=>onToggleCampus(e.target.value)}><option value="">Tất cả cơ sở</option>{catalog?.campuses?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
  <label className="block text-sm">Mã học phần<input ref={courseInputRef} className={field} value={filters.courseCode} onChange={e=>onCourseCodeChange(e.target.value)} list="catalog-subjects" placeholder="Ví dụ IT001" /><datalist id="catalog-subjects">{catalog?.subjects?.map(s=><option key={s.id} value={s.code}>{s.name}</option>)}</datalist></label>
  <label className="block text-sm">Khoảng giá<select className={field} value={filters.priceRange} onChange={e=>onSelectPriceRange(e.target.value as typeof filters.priceRange)}><option value="">Tất cả mức giá</option><option value="free">Miễn phí</option><option value="under-30">Dưới 30.000đ</option><option value="30-70">30.000–70.000đ</option><option value="over-70">Từ 70.000đ</option></select></label>
  <label className="block text-sm">Độ mới tối thiểu<select className={field} value={filters.conditionRange} onChange={e=>onSelectConditionRange(e.target.value as typeof filters.conditionRange)}><option value="">Tất cả</option><option value="above-90">Từ 90%</option><option value="70-90">Từ 70%</option></select></label>
  <button type="button" onClick={onResetFilters} className="text-[#9E3D00]">Xóa bộ lọc</button>
 </aside>;
}
