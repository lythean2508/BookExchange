import {Link} from 'react-router-dom';
import {useMyProfile,useMyItems,useMyReputation} from '../hooks';
import {ProfileSidebar,RecentPostsSection} from '../components';
import type {RecentPostItem} from '../types';
export default function UserProfileOverviewPage(){
 const {data:profile}=useMyProfile();const {data:reputation}=useMyReputation();
 const all=useMyItems({size:5});const active=useMyItems({status:'AVAILABLE',size:1});const completed=useMyItems({status:'COMPLETED',size:1});
 const recent:RecentPostItem[]=(all.data?.data||[]).map(item=>({id:String(item.itemId),title:item.title,thumbnailUrl:item.images[0]?.imageUrl||'/placeholder.svg',condition:`Độ mới ${item.itemCondition??0}%`,category:item.category||'',timeAgo:new Date(item.createdAt).toLocaleString('vi-VN'),location:item.campusName||'',type:item.type==='GIVEAWAY'?'gift':'pass',price:item.price??undefined,statusText:item.status,actionLabel:'Xem bài'}));
 return <section className="flex flex-col lg:flex-row gap-6">
  <ProfileSidebar fullName={profile?.fullName||''} phone={profile?.phone||''} postsCount={all.data?.meta.totalItems??0} isVerified={false} activeTab="overview" />
  <div className="flex-1 space-y-5"><h1 className="text-2xl font-bold">Tổng quan tài khoản</h1>
   <div className="grid sm:grid-cols-3 gap-3">{Object.entries({'Tổng bài đăng':all.data?.meta.totalItems??0,'Đang hiển thị':active.data?.meta.totalItems??0,'Đã hoàn tất':completed.data?.meta.totalItems??0}).map(([label,count])=><article className="bg-white rounded-xl border p-5" key={label}><h2>{label}</h2><strong className="text-2xl">{count}</strong></article>)}</div>
   <p>Uy tín: {reputation?.trustScore??0}/5 · {reputation?.reviewCount??0} đánh giá</p>
   <Link to="/profile/me?tab=security" className="text-[#9E3D00]">Cập nhật hồ sơ và mật khẩu</Link>
   {all.isError?<p>Không tải được bài đăng. <button onClick={()=>all.refetch()}>Thử lại</button></p>:<RecentPostsSection posts={recent} />}
  </div></section>;
}
export {UserProfileOverviewPage};
