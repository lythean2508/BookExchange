import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ChatProvider } from '@/context/ChatContext';
import { ToastProvider, toast } from '@/components/feedback/Toast';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { AppRoutes } from '@/routes/AppRoutes';
import { ApiErrorResponse } from '@/types/api';

/**
 * Xử lý lỗi hạ tầng toàn cục (500, lỗi mạng, timeout) thông qua TanStack Query Cache
 * Các lỗi nghiệp vụ (400, 422) để component và hook cục bộ tự xử lý
 */
const handleGlobalInfrastructureError = (error: unknown) => {
  const apiError = error as ApiErrorResponse;
  if (
    !apiError?.statusCode ||
    apiError.statusCode >= 500 ||
    apiError.errorCode === 'NETWORK_ERROR' ||
    apiError.errorCode === 'TIMEOUT_ERROR'
  ) {
    toast.error(apiError?.message || 'Hệ thống gặp sự cố. Vui lòng thử lại sau!');
  }
};

export const App: React.FC = () => {
  // Khởi tạo QueryClient với cấu hình cache và Global Error Handler
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => handleGlobalInfrastructureError(error),
        }),
        mutationCache: new MutationCache({
          onError: (error) => handleGlobalInfrastructureError(error),
        }),
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 1000 * 60 * 3, // 3 phút
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <ToastProvider>
            <ChatProvider>
              <AppRoutes />
            </ChatProvider>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
