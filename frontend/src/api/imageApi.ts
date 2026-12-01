import {axiosClient} from './axiosClient';
import {privateImage} from './contracts';
import {ENV} from '@/configs/env';
import type {AxiosResponse} from 'axios';

/** Binary responses are intentionally not wrapped in the JSON ApiResponse envelope. */
export async function readProtectedImage(url:string,signal:AbortSignal):Promise<Blob>{
 if(!privateImage(url,ENV.API_BASE_URL,window.location.origin))throw new Error('Untrusted image endpoint');
 const response=await axiosClient.get<AxiosResponse<Blob>>(url,{responseType:'blob',signal});
 return response.data;
}
