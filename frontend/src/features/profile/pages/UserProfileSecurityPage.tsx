import {PageHeader} from '@/components/ui/PageHeader';
import {Panel} from '@/components/ui/Panel';
import {useMemo} from 'react';
import {useMyProfile,useUpdateProfile,useChangePassword} from '../hooks';
import {StudentInfoSection,SecurityPasswordSection,ProfileSidebar} from '../components';
import {useAuth} from '@/context/AuthContext';
import {useNavigate} from 'react-router-dom';
import {AvatarSettings} from '../components/AvatarSettings';
import {GoogleAccountSettings} from '../components/GoogleAccountSettings';
export default function UserProfileSecurityPage(){
 const {data:profile,isLoading,isError}=useMyProfile();const update=useUpdateProfile();const password=useChangePassword();
 const {login,user,logout}=useAuth();const navigate=useNavigate();
 const info=useMemo(()=>({fullName:profile?.fullName||'',mssv:profile?.studentCode||'',eduEmail:profile?.email||'',phone:profile?.phone||''}),[profile]);
 if(isLoading)return <p>Đang tải hồ sơ…</p>;if(isError||!profile)return <p>Không tải được hồ sơ.</p>;
 return <section className="flex flex-col lg:flex-row gap-6"><ProfileSidebar fullName={profile.fullName} phone={profile.phone||''}  isVerified={false} activeTab="profile-security" />
  <div className="flex-1 w-full min-w-0"><PageHeader eyebrow="TÀI KHOẢN" title="Hồ sơ & bảo mật" description="Cập nhật thông tin liên hệ và quản lý mật khẩu của bạn."/><Panel className="space-y-8">
   <AvatarSettings profile={profile} />
   <StudentInfoSection initialData={info} onSave={async data=>{
    const avatar = profile.avatar;
    const managedAvatar = avatar && /\/api\/v1\/users\/\d+\/avatar\//.test(avatar);
    const response = await update.mutateAsync({
      fullName:data.fullName.trim(), phone:data.phone.trim()||null,
      avatar:managedAvatar ? undefined : avatar, campusId:profile.campusId,
    });
    if(user) login({...user,name:response.data.fullName,avatarUrl:response.data.avatar||undefined});
   }} />
   <SecurityPasswordSection onUpdatePassword={async(currentPassword,newPassword)=>{await password.mutateAsync({oldPassword:currentPassword,newPassword});logout();navigate('/auth/login');}} />
   <GoogleAccountSettings />
  </Panel></div></section>;
}
export {UserProfileSecurityPage};
