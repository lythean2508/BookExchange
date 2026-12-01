import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { tokenStorage } from '@/utils/tokenStorage';
import { authApi } from '../api/authApi';
import type { LoginRequest, AuthTokenResponse, GoogleCredential } from '../types';
import { profileToAuthUser } from '../utils/profileToAuthUser';
import type { ApiResponse } from '@/types/api';
export const useLogin = () => {
 const {login}=useAuth();const {showToast}=useToast();const queryClient=useQueryClient();
 return useMutation({
  mutationFn:async(payload:LoginRequest | (GoogleCredential & { rememberMe?: boolean })):Promise<ApiResponse<AuthTokenResponse>>=>{
   const {rememberMe=true,...credentials}=payload;
   const response='credential' in credentials
    ? await authApi.loginGoogle(credentials)
    : await authApi.login(credentials);
   const token=response.data?.accessToken;
   if(!token)throw new Error('Đăng nhập chưa trả về phiên hợp lệ.');
   tokenStorage.setAccessToken(token,rememberMe);
   try {
    const {data:profile}=await authApi.getMe();
    if(!profile?.userId)throw new Error('Không tải được hồ sơ tài khoản.');
    response.data.user=profileToAuthUser(profile);
    return response;
   }catch(error){tokenStorage.clearTokens();throw error;}
  },
  onSuccess:response=>{
   const u=response.data.user!;queryClient.clear();
   login({id:u.id,email:u.email,name:u.name,school:u.school||'',studentId:u.studentId,
    reputationRating:u.reputationRating??0,avatarInitial:u.name.charAt(0),avatarUrl:u.avatarUrl,role:u.role==='ADMIN'?'ADMIN':'STUDENT'},response.data.accessToken);
   showToast({type:'success',message:`Chào mừng ${u.name}!`});
  },
  onError:(error:Error)=>showToast({type:'error',message:error.message||'Đăng nhập không thành công.'}),
 });
};
