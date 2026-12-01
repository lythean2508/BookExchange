import {useLiveDashboard} from '../hooks/useLiveAdmin';
import {useState} from 'react';
export default function LiveDashboard(){
 const [days,setDays]=useState(7);
 const query=useLiveDashboard(days);
 const data=query.data?.data;
 const metrics=data?{'Bài đăng mới':data.newItems,'Bài chờ duyệt':data.pendingItems,'Báo cáo đang mở':data.openReports,'Bài bị báo cáo':data.reportedItems,'Đề xuất trao đổi':data.exchangeRequests,'Giao dịch hoàn tất':data.completedExchanges}:{};
 return <section className="space-y-5"><h1 className="text-2xl font-bold">Tổng quan hệ thống</h1>
  <label>Khoảng thời gian<select value={days} className="p-2 border rounded-xl ml-2" onChange={e=>setDays(Number(e.target.value))}>{[1,7,30].map(n=><option key={n} value={n}>{n} ngày gần nhất</option>)}</select></label>
  {query.isLoading&&<p>Đang tải thống kê…</p>}{query.isError&&<button onClick={()=>query.refetch()}>Không tải được thống kê. Thử lại</button>}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Object.entries(metrics).map(([name,count])=><article key={name} className="bg-white rounded-2xl p-5 border border-[#E6DACD]"><h2>{name}</h2><strong className="text-3xl text-[#9E3D00]">{count}</strong></article>)}</div>
  {data&&<p>Tỷ lệ giao dịch hoàn tất: {data.exchangeSuccessRate.toFixed(1)}%</p>}
  <h2 className="text-lg font-bold">Bài đăng theo học phần</h2><ul>{data?.topSubjects.map(subject=><li key={subject.subjectCode} className="bg-white rounded-xl p-3 my-2">{subject.subjectCode} — {subject.subjectName}: {subject.itemCount} bài</li>)}</ul>
 </section>;
}
