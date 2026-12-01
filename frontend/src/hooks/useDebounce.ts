import { useState, useEffect } from 'react';

/**
 * Trì hoãn cập nhật giá trị tìm kiếm để hạn chế gọi API liên tục khi người dùng đang gõ.
 */
export function useDebounce<T>(value: T, delayMs = 350): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
