import {useLiveAdminItems,useItemModeration} from '../hooks/useLiveAdmin';
import {useState} from 'react';
import {ApiImage} from '@/components/ui/ApiImage';
export default function LiveAdminPosts(){
 const [page,setPage]=useState(0);const [notes,setNotes]=useState<Record<number,string>>({});
 const list=useLiveAdminItems(page);
 const moderation=useItemModeration(notes);
 return <section className="space-y-5"><h1 className="text-2xl font-bold">Kiểm duyệt bài đăng</h1>
  <p>{list.data?.meta.totalItems??0} bài đang chờ duyệt</p>
  {list.isLoading&&<p role="status">Đang tải…</p>}
  {list.isError&&<button onClick={()=>list.refetch()}>Không tải được danh sách. Thử lại</button>}
  {list.data?.data.length===0&&<p>Không có bài đăng chờ duyệt.</p>}
  {list.data?.data.map(item=><article key={item.itemId} className="bg-white rounded-2xl border border-[#E6DACD] p-5 space-y-3">
   <h2 className="text-lg font-bold">#{item.itemId} — {item.title}</h2>
   <p>{item.author?.fullName} · {item.campusName} · {item.category} · {item.type} · {item.itemCondition}%</p>
   <p className="whitespace-pre-wrap">{item.description}</p>
   <div className="flex gap-2 overflow-x-auto">{item.images.map(image=><ApiImage key={image.imageId} src={image.imageUrl} alt={item.title} className="h-40 w-40 rounded-xl object-cover" />)}</div>
   <label className="block">Lý do từ chối<textarea aria-label={`Lý do từ chối bài ${item.itemId}`} maxLength={500} value={notes[item.itemId]||''} onChange={e=>setNotes(prev=>({...prev,[item.itemId]:e.target.value}))} className="block w-full border rounded-xl p-3" /></label>
   <div className="flex gap-3"><button className="bg-emerald-700 text-white px-4 py-2 rounded-xl disabled:opacity-40" disabled={moderation.isPending} onClick={()=>moderation.mutate({id:item.itemId,approve:true})}>Duyệt bài</button>
    <button className="bg-red-700 text-white px-4 py-2 rounded-xl disabled:opacity-40" disabled={moderation.isPending||!notes[item.itemId]?.trim()} onClick={()=>moderation.mutate({id:item.itemId,approve:false})}>Từ chối</button></div>
  </article>)}
  <div className="flex gap-4"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Trang trước</button><span>Trang {page+1} / {Math.max(1,list.data?.meta.totalPages??1)}</span><button disabled={!list.data?.meta.hasNextPage} onClick={()=>setPage(p=>p+1)}>Trang sau</button></div>
 </section>;
}
