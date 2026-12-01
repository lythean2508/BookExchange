import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Sprout,
  LogIn,
} from 'lucide-react';
import { HeaderUser } from '@/types/ui/header';
import { LoginModal } from '@/components/auth';
import { CampusSearchBar } from '@/components/ui';
import { SearchItemResult } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { useItemCatalog } from '@/features/posts/hooks';
import { useMyItems } from '@/features/profile/hooks';
import { ROUTES } from '@/constants/routes';
import { UserProfile } from '@/features/profile/types';
import { UserMenuDropdown } from './UserMenuDropdown';
import { CategoryNavBar } from './CategoryNavBar';
import { NotificationBellButton } from './NotificationBellButton';
import { MessageNavButton } from './MessageNavButton';

export interface NavbarProps {
  onSearch?: (query: string) => void;
  onPostClick?: () => void;
  onSelectItem?: (item: SearchItemResult) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearch, onPostClick, onSelectItem }) => {
  const {data:catalog}=useItemCatalog();
  const {data:activePosts}=useMyItems({status:'AVAILABLE',size:1});
  const realCategories=catalog?.categories?.filter(c=>typeof c==='object').map(c=>typeof c==='object'?{id:String(c.id),name:c.name,slug:String(c.id),icon:'book',hasDropdown:false}:null).filter(c=>c!==null)||[];
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, logout } = useAuth();
  const { showToast } = useToast();

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get('login') === 'true';
  });

  // Tự động mở LoginModal khi chuyển hướng từ Register hoặc có query param ?login=true
  useEffect(() => {
    const stateObj = location.state as { openLogin?: boolean } | null;
    if (stateObj?.openLogin) {
      const timer = setTimeout(() => {
        setIsLoginModalOpen(true);
        window.history.replaceState({}, document.title, window.location.pathname);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const handleOpenLogin = () => {
    setIsLoginModalOpen(true);
  };

  const handleLoginModalSuccess = (loggedInUser: HeaderUser) => {
    login({
      id: loggedInUser.id || `user-${Date.now()}`,
      email: loggedInUser.email || 'sinhvien@uit.edu.vn',
      name: loggedInUser.name,
      studentId: loggedInUser.studentId,
      school: loggedInUser.school,
      reputationRating: loggedInUser.reputationRating,
      avatarInitial: loggedInUser.avatarInitial,
      role: loggedInUser.role || 'STUDENT',
    });
    setIsLoginModalOpen(false);
    showToast({
      type: 'success',
      message: `Chào mừng ${loggedInUser.name} (${loggedInUser.school}) đã đăng nhập!`,
    });
    if (loggedInUser.role === 'ADMIN') {
      navigate(ROUTES.ADMIN.DASHBOARD);
    }
  };

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      message: 'Đã đăng xuất tài khoản.',
    });
  };

  const userProfile: UserProfile | null = useMemo(() => {
    if (!user) return null;
    return {
      fullName: user.name,
      email: user.email,
      campusLocation: user.school || 'Tài khoản UniPass',
      isVerifiedStudent: false,
      stats: {
        activePostsCount: activePosts?.meta.totalItems??0,
        giftedCount: 0,
        reputationScore: Math.round(((user.reputationRating??0) / 5) * 100),
      },
    };
  }, [user,activePosts]);

  const handlePostClickAction = () => {
    if (!isAuthenticated) {
      showToast({
        type: 'info',
        message: 'Vui lòng đăng nhập để đăng tin pass đồ hoặc tặng 0đ!',
      });
      setIsLoginModalOpen(true);
      return;
    }
    if (onPostClick) {
      onPostClick();
    } else {
      navigate(ROUTES.POSTS.CREATE);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface-card shadow-warm-xs">
      {/* Tier 1: Announcement Bar */}
      <div className="h-[28px] bg-surface-announcement border-b border-border-card text-xs">
        <div className="max-w-[1240px] h-full mx-auto px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-text-primary/80 text-[12px] truncate">
            <Sprout className="w-3.5 h-3.5 text-secondary-500 flex-shrink-0" />
            <span className="truncate">
              UniPass — Trao đổi sách và đồ dùng học tập, ưu tiên gặp trực tiếp an toàn.
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[12px] text-text-muted flex-shrink-0">
            <a href="#safe-rules" className="hover:text-brand-primary transition-colors">
              Quy tắc an toàn
            </a>
            <span className="text-border-subtle">•</span>
            <a href="#verify-student" className="hover:text-brand-primary transition-colors">
              Xác thực thẻ SV
            </a>
            <span className="text-border-subtle">•</span>
            <a href="#help" className="hover:text-brand-primary transition-colors">
              Trợ giúp
            </a>
          </div>
        </div>
      </div>

      {/* Tier 2: Main Header */}
      <div className="sm:h-[71px] bg-surface-card border-b border-border-divider">
        <div className="max-w-[1240px] h-full mx-auto px-4 sm:px-8 py-3 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-brand-50 border border-orange-200/60 flex items-center justify-center text-brand-primary shadow-warm-xs group-hover:scale-105 transition-warm">
              <BookOpen className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="font-heading font-bold text-[22px] text-brand-primary tracking-tight">
              UniPass
            </span>
          </Link>

          {/* Search Bar kèm Dropdown kết quả tức thì (Live Search Popup) */}
          <CampusSearchBar
            className="order-3 basis-full min-w-0 sm:order-none sm:basis-auto sm:flex-1 sm:max-w-[672px]"
            placeholder="Tìm giáo trình, máy tính, đồ KTX..."
            onSearch={(query) => {
              if (onSearch) {
                onSearch(query);
              } else {
                const trimmed = query.trim();
                navigate(
                  trimmed
                    ? `${ROUTES.POSTS.LIST}?q=${encodeURIComponent(trimmed)}`
                    : ROUTES.POSTS.LIST
                );
              }
            }}
            onSelectItem={(item) => {
              if (onSelectItem) {
                onSelectItem(item);
              } else {
                navigate(ROUTES.POSTS.DETAIL(item.item_id));
              }
            }}
          />

          {/* User Actions */}
          <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
            {/* Dropdown & Cửa sổ Tin nhắn trực tiếp */}
            <MessageNavButton />

            {/* Dropdown Thông báo */}
            <NotificationBellButton />

            {/* User Dropdown hoặc Nút Đăng nhập */}
            {userProfile ? (
              <UserMenuDropdown
                user={userProfile}
                isAdmin={user?.role === 'ADMIN'}
                onNavigate={(route) => {
                  if (route.startsWith('#')) {
                    const el = document.querySelector(route);
                    el?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    navigate(route);
                  }
                }}
                onLogout={handleLogout}
              />
            ) : (
              <button
                type="button"
                onClick={handleOpenLogin}
                className="h-[40px] px-3.5 sm:px-4 rounded-xl border border-border-card bg-surface-card hover:bg-surface-announcement hover:border-brand-primary/40 text-text-primary text-[14px] font-semibold flex items-center gap-2 shadow-warm-xs hover-lift transition-warm flex-shrink-0 active:scale-98 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-brand-primary" />
                <span>Đăng nhập</span>
              </button>
            )}

            {/* Nút Primary CTA: + Đăng tin */}
            <button
              type="button"
              onClick={handlePostClickAction}
              className="h-[40px] px-3.5 sm:px-4 rounded-xl bg-brand-primary hover:bg-brand-600 active:scale-98 text-white text-[14px] font-semibold flex items-center gap-1.5 shadow-warm-xs hover-lift transition-warm flex-shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Đăng tin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 3: Category Sub-Navbar kèm Mega Menu thả xuống */}
      <CategoryNavBar categories={realCategories}
        onSelectCategory={(category) => {
          if (!category.hasDropdown) {
            navigate(`${ROUTES.POSTS.LIST}?tag=urgent`);
          }
        }}
        onViewAllCategory={(category) => {
          navigate(`${ROUTES.POSTS.LIST}?category=${category.slug}`);
        }}
        onSelectSubItem={(subItem) => {
          navigate(`${ROUTES.POSTS.LIST}?category=${subItem.slug}`);
        }}
      />

      {/* Modal Đăng nhập */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginModalSuccess}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          navigate(ROUTES.AUTH.REGISTER);
        }}
        onForgotPassword={() => {
          setIsLoginModalOpen(false);
          navigate(ROUTES.AUTH.FORGOT_PASSWORD);
        }}
      />
    </header>
  );
};
