import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Component hỗ trợ tự động cuộn lên đầu trang (0, 0)
 * khi người dùng chuyển hướng giữa các trang trong ứng dụng React Router SPA.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
