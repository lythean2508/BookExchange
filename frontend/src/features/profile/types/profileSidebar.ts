export type ProfileSidebarTab =
  | 'overview'
  | 'posts'
  | 'offers'
  | 'reports'
  | 'profile-security';

export interface ProfileSidebarProps {
  fullName: string;
  phone: string;
  postsCount?: number;
  offersCount?: number;
  isVerified?: boolean;
  activeTab?: ProfileSidebarTab;
  onTabChange?: (tab: ProfileSidebarTab) => void;
  onLogout?: () => void;
  className?: string;
}
