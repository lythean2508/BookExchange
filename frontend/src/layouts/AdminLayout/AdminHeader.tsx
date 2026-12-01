import {useNavigate} from 'react-router-dom';
import {Menu,Home,Shield} from 'lucide-react';
import {useAuth} from '@/context/AuthContext';
import type {AdminHeaderProps} from '@/types';
export function AdminHeader({onOpenMobileSidebar,className=''}:AdminHeaderProps){
 const navigate=useNavigate();const {user}=useAuth();
 return <header className={`sticky top-0 z-30 bg-white border-b border-[#EFE6DC] p-4 flex items-center justify-between gap-3 ${className}`}>
  <div className="flex items-center gap-2 min-w-0">{onOpenMobileSidebar&&<button aria-label="Mở menu quản trị" className="lg:hidden p-2" onClick={onOpenMobileSidebar}><Menu size={20}/></button>}<Shield size={20}/><h1 className="font-bold truncate">Quản trị UniPass</h1></div>
  <div className="flex items-center gap-3"><span className="hidden sm:inline">{user?.name} · ADMIN</span><button aria-label="Về trang chủ sinh viên" onClick={()=>navigate('/')} className="p-2 border rounded-xl"><Home size={20}/></button></div>
 </header>;
}
export default AdminHeader;
