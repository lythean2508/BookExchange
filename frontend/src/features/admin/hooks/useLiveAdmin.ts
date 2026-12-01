import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {useToast} from '@/components/feedback/Toast';
import {postKeys} from '@/features/posts/hooks/postKeys';
import {profileKeys} from '@/features/profile/hooks/profileKeys';
import type {BackendReportStatus} from '@/types/api';
import {liveAdminApi} from '../api/liveAdminApi';
import {adminKeys} from './adminKeys';

export const useLiveAdminItems=(page:number)=>useQuery({queryKey:adminKeys.liveItems(page),queryFn:()=>liveAdminApi.items(page)});
export const useLiveAdminReports=(status:BackendReportStatus|'',targetType:string,page:number)=>useQuery({queryKey:adminKeys.liveReports(status,targetType,page),queryFn:()=>liveAdminApi.reports(status,targetType,page)});
export const useLiveDashboard=(days:number)=>useQuery({queryKey:adminKeys.liveDashboard(days),queryFn:()=>liveAdminApi.dashboard(days)});

export function useItemModeration(notes:Record<number,string>){
 const cache=useQueryClient();const {showToast}=useToast();
 return useMutation({mutationFn:({id,approve}:{id:number;approve:boolean})=>liveAdminApi.moderateItem(id,approve,notes[id]?.trim()),
  onSuccess:()=>{
   cache.invalidateQueries({queryKey:adminKeys.all});cache.invalidateQueries({queryKey:postKeys.all});cache.invalidateQueries({queryKey:profileKeys.all});
   showToast({type:'success',message:'Đã cập nhật kết quả kiểm duyệt.'});
  },onError:(error:Error)=>showToast({type:'error',message:error.message})});
}
export function useReportModeration(notes:Record<number,string>){
 const cache=useQueryClient();const {showToast}=useToast();
 return useMutation({mutationFn:({id,decision}:{id:number;decision:BackendReportStatus})=>liveAdminApi.moderateReport(id,decision,notes[id]?.trim()),
  onSuccess:()=>{cache.invalidateQueries({queryKey:adminKeys.all});showToast({type:'success',message:'Đã cập nhật kết quả xử lý báo cáo.'});},
  onError:(error:Error)=>showToast({type:'error',message:error.message})});
}
