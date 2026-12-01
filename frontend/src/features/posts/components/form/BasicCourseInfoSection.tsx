import type { BasicCourseInfoSectionProps } from '../../types';
import { useItemCatalog } from '../../hooks';
export function BasicCourseInfoSection({categoryId,onCategoryChange,courseCode,onCourseCodeChange,university,onUniversityChange,title,onTitleChange}:BasicCourseInfoSectionProps) {
 const {data:response,isLoading}=useItemCatalog();const catalog=response;
 const field='w-full rounded-xl border border-[#EFE6DC] p-3 bg-white text-sm';
 return <section className="bg-white border border-[#EFE6DC] rounded-2xl p-5 space-y-4">
  <h2 className="font-bold">Thông tin cơ bản & học phần</h2>
  <label className="block text-sm">Tiêu đề<input required maxLength={200} className={field} value={title} onChange={e=>onTitleChange(e.target.value)} /></label>
  <label className="block text-sm">Danh mục<select required className={field} value={categoryId} onChange={e=>onCategoryChange(e.target.value)} disabled={isLoading}>
   <option value="">Chọn danh mục</option>{catalog?.categories?.map(c=>typeof c==='object'&&<option key={c.id} value={c.id}>{c.name}</option>)}
  </select></label>
  <label className="block text-sm">Trường<select className={field} value={university} onChange={e=>{onUniversityChange(e.target.value);onCourseCodeChange('');}}>
   <option value="">Chọn trường</option>{catalog?.universities?.map(u=><option key={u.id} value={String(u.id)}>{u.name}</option>)}
  </select></label>
  <label className="block text-sm">Học phần (không bắt buộc)<select className={field} value={courseCode} onChange={e=>onCourseCodeChange(e.target.value)}>
   <option value="">Không gắn học phần</option>{catalog?.subjects?.filter(s=>!university||s.universityId===Number(university)).map(s=><option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
  </select></label>
 </section>;
}
