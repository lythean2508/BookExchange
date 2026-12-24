import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Component hỗ trợ tự động cuộn lên đầu trang (0, 0)
 * khi chuyển trang mà không có liên kết đến một mục cụ thể.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
