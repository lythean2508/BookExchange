import {createContext,useContext,useState,useEffect,useCallback,type ReactNode} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import type {AuthUser,AuthContextType} from '@/types/auth';
import {tokenStorage} from '@/utils/tokenStorage';
import {authApi} from '@/features/auth/api/authApi';

const Context=createContext<AuthContextType|undefined>(undefined);
export function AuthProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<AuthUser|null>(null);const [isLoading,setLoading]=useState(true);const cache=useQueryClient();
 const login=useCallback((value:AuthUser,token=tokenStorage.getAccessToken()||'')=>{if(!token)return;tokenStorage.setAccessToken(token);setUser(value);tokenStorage.setUser(value);},[]);
 const logout=useCallback(()=>{tokenStorage.clearTokens();setUser(null);cache.clear();},[cache]);
 useEffect(()=>{
  let cancelled=false;
  const initialToken=tokenStorage.getAccessToken();
  if(!initialToken){setLoading(false);return;}
  authApi.getMe().then(({data:p})=>{
   if(cancelled||tokenStorage.getAccessToken()!==initialToken)return;
   login({id:String(p.userId),email:p.email,name:p.fullName,school:'',studentId:p.studentCode,reputationRating:p.trustScore??0,avatarInitial:p.fullName.charAt(0),role:p.role==='ADMIN'?'ADMIN':'STUDENT'});
  }).catch(()=>{if(!cancelled&&tokenStorage.getAccessToken()===initialToken)logout();}).finally(()=>{if(!cancelled)setLoading(false);});
  return()=>{cancelled=true;};
 },[login,logout]);
 useEffect(()=>{window.addEventListener('unipass:session-ended',logout);return()=>window.removeEventListener('unipass:session-ended',logout);},[logout]);
 return <Context.Provider value={{user,isAuthenticated:Boolean(user),isLoading,login,logout}}>{children}</Context.Provider>;
}
export function useAuth(){const value=useContext(Context);if(!value)throw new Error('AuthProvider is required');return value;}
