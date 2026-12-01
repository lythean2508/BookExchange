import { ENV } from '@/configs/env';
import { AdminSubmodulePlaceholderPage } from '@/features/admin/pages/AdminSubmodulePlaceholderPage';
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';

import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { AdminRoute } from '@/routes/AdminRoute';

// Lazy loading pages
const HomePage = lazy(() => import('@/pages/Home'));
const RegisterPage = lazy(() => import('@/pages/Auth/Register'));
const LoginPage = lazy(() => import('@/pages/Auth/Login'));
const VerifyOtpPage = lazy(() => import('@/pages/Auth/VerifyOtp'));
const ForgotPasswordPage = lazy(() => import('@/pages/Auth/ForgotPassword'));
const ResetPasswordPage = lazy(() => import('@/pages/Auth/ResetPassword'));
const ProfilePage = lazy(() => import('@/pages/Profile'));
const ProfileReportsPage = lazy(() => import('@/pages/Profile/Reports'));
const PublicProfilePage = lazy(() => import('@/pages/Profile/PublicProfile'));
const MyPostDetailPage = lazy(() => import('@/pages/MyPostDetail'));
const CreatePostPage = lazy(() => import('@/pages/CreatePost'));
const EditPostPage = lazy(() => import('@/pages/EditPost'));
const PostListPage = lazy(() => import('@/pages/PostList'));
const MyOffersPage = lazy(() => import('@/pages/MyOffers'));
const AdminDashboardPage = lazy(() => import('@/features/admin/pages/LiveDashboard'));
const AdminPostsPage = lazy(() => import('@/features/admin/pages/LiveAdminPosts'));
const AdminReportsPage = lazy(() => import('@/features/admin/pages/LiveAdminReports'));
const AdminUsersPage = lazy(() => import('@/pages/Admin/Users'));
const AdminCategoriesPage = lazy(() => import('@/pages/Admin/Categories'));
const AdminLogsPage = lazy(() => import('@/pages/Admin/Logs'));
const ProductDetailPage = lazy(() => import('@/pages/PostDetail'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

const PageLoader: React.FC = () => (
  <div className="min-h-[400px] flex items-center justify-center">
    <Spinner size="lg" />
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth Routes */}
        <Route path={ROUTES.AUTH.LOGIN} element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path={ROUTES.AUTH.REGISTER} element={<RegisterPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path={ROUTES.AUTH.VERIFY_OTP} element={<VerifyOtpPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path={ROUTES.AUTH.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path={ROUTES.AUTH.RESET_PASSWORD} element={<ResetPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* MainLayout Routes */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          {[
            ROUTES.PROFILE.ME,
            '/profile',
            '/profile/overview',
            '/profile/security',
          ].map((profilePath) => (
            <Route
              key={profilePath}
              path={profilePath}
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          ))}
          <Route
            path={ROUTES.PROFILE.MY_REPORTS}
            element={
              <ProtectedRoute>
                <ProfileReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROFILE.USER()}
            element={<ProtectedRoute><PublicProfilePage /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.POSTS.CREATE}
            element={
              <ProtectedRoute>
                <CreatePostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/create"
            element={
              <ProtectedRoute>
                <CreatePostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.POSTS.EDIT()}
            element={
              <ProtectedRoute>
                <EditPostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROFILE.MY_POST_DETAIL()}
            element={
              <ProtectedRoute>
                <MyPostDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/my-posts/:id"
            element={
              <ProtectedRoute>
                <MyPostDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.OFFERS.MY_OFFERS}
            element={
              <ProtectedRoute>
                <MyOffersPage />
              </ProtectedRoute>
            }
          />
          <Route path={ROUTES.POSTS.LIST} element={<PostListPage />} />
          <Route path={ROUTES.POSTS.DETAIL()} element={<ProductDetailPage />} />
          <Route path="/posts/:id" element={<ProductDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* AdminLayout Routes (RBAC: ADMIN only) */}
        <Route
          path={ROUTES.ADMIN.ROOT}
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.ADMIN.DASHBOARD} replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="posts" element={<AdminPostsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="users" element={ENV.USE_MOCK ? <AdminUsersPage /> : <AdminSubmodulePlaceholderPage />} />
          <Route path="categories" element={ENV.USE_MOCK ? <AdminCategoriesPage /> : <AdminSubmodulePlaceholderPage />} />
          <Route path="logs" element={<AdminLogsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
