import {useParams,Link,useNavigate} from 'react-router-dom';
import {useItemDetail,useDeletePost} from '../hooks';
import {ApiImage} from '@/components/ui/ApiImage';
import {useAuth} from '@/context/AuthContext';
export default function MyPostDetailPage(){
 const {id}=useParams();const navigate=useNavigate();const {user}=useAuth();
 const {data:item,isLoading,isError}=useItemDetail(id);const hide=useDeletePost();
 if(isLoading)return <p role="status">Đang tải bài đăng…</p>;
 if(isError||!item||item.userId!==Number(user?.id))return <p>Không tìm thấy bài đăng thuộc tài khoản của bạn.</p>;
 const locked=['RESERVED','COMPLETED'].includes(item.status);
 return <section className="space-y-5"><Link to="/profile/me?tab=posts">← Bài đăng của tôi</Link>
  <article className="bg-white rounded-2xl p-6 border space-y-4"><h1 className="font-bold text-2xl">{item.title}</h1>
   <p>#{item.itemId} · Trạng thái: {item.status} · {item.type} · {item.price==null?'Đổi ngang':item.price.toLocaleString('vi-VN')+' đ'}</p>
   {item.rejectionReason&&<p className="text-red-700">Lý do từ chối: {item.rejectionReason}</p>}
   <div className="flex flex-wrap gap-3">{item.images.map(image=><ApiImage key={image.imageId} src={image.imageUrl} alt={item.title} className="w-52 h-52 object-cover rounded-xl" />)}</div>
   <p className="whitespace-pre-wrap">{item.description}</p><p>{item.category} · {item.courseCode} · {item.campusName}</p>
   <div className="flex flex-wrap gap-3"><button className="px-4 py-2 border rounded-xl disabled:opacity-40" disabled={locked} onClick={()=>navigate(`/posts/${item.itemId}/edit`)}>Chỉnh sửa bài</button>
    <button className="px-4 py-2 border rounded-xl disabled:opacity-40" disabled={locked||hide.isPending||item.status==='HIDDEN'} onClick={()=>hide.mutate(item.itemId,{onSuccess:()=>navigate('/profile/me?tab=posts')})}>Ẩn bài đăng</button>
    <Link className="px-4 py-2 rounded-xl bg-[#9E3D00] text-white" to="/my-offers">Đề xuất & xác nhận giao dịch</Link></div>
   <p className="text-sm text-[#756A63]">Giao dịch chỉ hoàn tất sau khi cả hai bên xác nhận. Bài đã chỉnh sửa cần được duyệt lại.</p>
  </article></section>;
}
export {MyPostDetailPage};
