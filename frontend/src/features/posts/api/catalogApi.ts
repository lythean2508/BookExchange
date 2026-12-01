import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { itemQuery } from '@/api/contracts';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { ItemCatalog, BackendItem, GetItemsParams } from '../types';
type Row = Record<string, string | number | null>;
export const catalogApi = {
 getCatalog: async ():Promise<ApiResponse<ItemCatalog>> => {
  const response=await axiosClient.get<ApiResponse<Record<string,Row[]>>>(ENDPOINTS.ITEMS.CATALOG);
  const d=response.data;
  return {...response,data:{
   universities:(d.universities||[]).map(r=>({id:Number(r.universityId??r.id),name:String(r.universityName??r.name)})),
   campuses:(d.campuses||[]).map(r=>({id:Number(r.campusId??r.id),universityId:Number(r.universityId),name:String(r.campusName??r.name)})),
   categories:(d.categories||[]).filter(r=>typeof r==='object').map(r=>({id:Number(r.categoryId??r.id),name:String(r.categoryName??r.name),parentId:r.parentId==null?null:Number(r.parentId)})),
   subjects:(d.subjects||[]).filter(r=>typeof r==='object').map(r=>({id:Number(r.subjectId??r.id),universityId:Number(r.universityId),code:String(r.subjectCode??r.code),name:String(r.subjectName??r.name)})),
  }};
 },
 getItems:(params?:GetItemsParams):Promise<PaginatedResponse<BackendItem>> =>
  axiosClient.get(ENDPOINTS.ITEMS.LIST,{params:itemQuery(params as Record<string,unknown>)}),
};
