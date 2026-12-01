import {useLiveAdminReports,useReportModeration} from '../hooks/useLiveAdmin';
import {useState} from 'react';
import {ApiImage} from '@/components/ui/ApiImage';
import type {BackendReportStatus} from '@/types/api';
export default function LiveAdminReports(){
 const [status,setStatus]=useState<BackendReportStatus|''>('OPEN');const [page,setPage]=useState(0);
 const [targetType,setTarget]=useState('');const [notes,setNotes]=useState<Record<number,string>>({});
 const list=useLiveAdminReports(status,targetType,page);
 const moderate=useReportModeration(notes);
 const labels:Record<string,string>={OPEN:'Chờ tiếp nhận',IN_REVIEW:'Đang xác minh',RESOLVED:'Đã xử lý',DISMISSED:'Đã bác bỏ'};
 return <section className="space-y-5"><h1 className="text-2xl font-bold">Báo cáo vi phạm</h1>
  <div className="flex gap-4"><label>Trạng thái<select aria-label="Trạng thái báo cáo" className="ml-2 p-2 rounded-xl border" value={status} onChange={e=>{setStatus(e.target.value as BackendReportStatus|'');setPage(0);}}><option value="">Tất cả</option>{Object.entries(labels).map(([key,value])=><option key={key} value={key}>{value}</option>)}</select></label>
   <label>Đối tượng<select className="ml-2 p-2 rounded-xl border" value={targetType} onChange={e=>{setTarget(e.target.value);setPage(0);}}><option value="">Tất cả</option><option value="ITEM">Bài đăng</option><option value="USER">Tài khoản</option></select></label></div>
  {list.isLoading&&<p role="status">Đang tải…</p>}{list.isError&&<button onClick={()=>list.refetch()}>Không tải được báo cáo. Thử lại</button>}
  {list.data?.data.length===0&&<p>Không có báo cáo phù hợp.</p>}
  {list.data?.data.map(report=><article key={report.reportId} className="bg-white rounded-2xl border border-[#E6DACD] p-5 space-y-3">
   <h2 className="font-bold text-lg">Báo cáo #{report.reportId} — {report.targetLabel||`${report.targetType} #${report.targetId}`}</h2>
   <p>Người gửi #{report.reporterId} · {report.reason} · {labels[report.status]}</p>
   <p className="whitespace-pre-wrap">{report.description}</p>
   <div className="flex gap-2 overflow-x-auto">{report.images?.map(image=><ApiImage key={image.imageId} src={image.url} alt={`Bằng chứng báo cáo ${report.reportId}, ảnh ${image.position}`} className="h-44 w-44 rounded-xl object-cover" />)}</div>
   {report.adminNote&&<p className="bg-orange-50 p-3 rounded-xl">Ghi chú nội bộ: {report.adminNote}</p>}
   {!['RESOLVED','DISMISSED'].includes(report.status)&&<>
    <label>Ghi chú xử lý<textarea aria-label={`Ghi chú báo cáo ${report.reportId}`} maxLength={1000} value={notes[report.reportId]||''} onChange={e=>setNotes(prev=>({...prev,[report.reportId]:e.target.value}))} className="w-full block border rounded-xl p-3" /></label>
    <div className="flex flex-wrap gap-3">{(['IN_REVIEW','RESOLVED','DISMISSED'] as const).map(decision=><button key={decision} className="bg-[#9E3D00] text-white rounded-xl px-4 py-2 disabled:opacity-40" disabled={moderate.isPending||(decision!=='IN_REVIEW'&&!notes[report.reportId]?.trim())} onClick={()=>moderate.mutate({id:report.reportId,decision})}>{labels[decision]}</button>)}</div>
   </>}
  </article>)}
  <div className="flex gap-4"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Trang trước</button><span>Trang {page+1} / {Math.max(1,list.data?.meta.totalPages??1)}</span><button disabled={!list.data?.meta.hasNextPage} onClick={()=>setPage(p=>p+1)}>Trang sau</button></div>
 </section>;
}
