import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {assetUrl,privateImage} from '@/api/contracts';
import {readProtectedImage} from '@/api/imageApi';
import {ENV} from '@/configs/env';
import {useAuth} from '@/context/AuthContext';
import {imageKeys} from './imageKeys';

export function useApiImage(src:string|undefined){
 const original=assetUrl(src,ENV.API_BASE_URL,window.location.origin);
 const protectedUrl=privateImage(original,ENV.API_BASE_URL,window.location.origin);
 const {user}=useAuth();
 const query=useQuery({queryKey:imageKeys.content(user?.id||'',original),queryFn:({signal})=>readProtectedImage(original,signal),enabled:protectedUrl&&Boolean(user),retry:false,staleTime:60000,gcTime:0});
 const [loaded,setLoaded]=useState<{blob:Blob;url:string}|null>(null);
 useEffect(()=>{
  if(!query.data)return;
  const blob=query.data;const url=URL.createObjectURL(blob);setLoaded({blob,url});
  return()=>URL.revokeObjectURL(url);
 },[query.data]);
 return protectedUrl&&user ? (loaded?.blob===query.data?loaded?.url||'/placeholder.svg':'/placeholder.svg'):original;
}
