import {axiosClient} from '@/api/axiosClient';
import {ENDPOINTS} from '@/api/endpoints';
import type {ApiResponse,PaginatedResponse,BackendAdminDashboardDTO,BackendReportStatus} from '@/types/api';
import type {BackendItem} from '@/features/posts/types';
import type {LiveAdminReport} from '../types';

export const liveAdminApi={
 items:(page:number)=>axiosClient.get(ENDPOINTS.ADMIN.ITEMS,{params:{page,size:10}}) as unknown as Promise<PaginatedResponse<BackendItem>>,
 moderateItem:(id:number,approve:boolean,reason?:string)=>axiosClient.put(ENDPOINTS.ADMIN.MODERATION(id),{approve,reason:approve?null:reason}) as unknown as Promise<ApiResponse<BackendItem>>,
 reports:(status:BackendReportStatus|'',targetType:string,page:number)=>axiosClient.get(ENDPOINTS.ADMIN.REPORTS,{params:{status:status||undefined,targetType:targetType||undefined,page,size:10}}) as unknown as Promise<PaginatedResponse<LiveAdminReport>>,
 moderateReport:(id:number,status:BackendReportStatus,adminNote?:string)=>axiosClient.put(ENDPOINTS.ADMIN.REPORT_MODERATION(id),{status,adminNote:adminNote||null}) as unknown as Promise<ApiResponse<LiveAdminReport>>,
 dashboard:(days:number)=>axiosClient.get(ENDPOINTS.ADMIN.DASHBOARD,{params:{days,top:10}}) as unknown as Promise<ApiResponse<BackendAdminDashboardDTO>>,
};
