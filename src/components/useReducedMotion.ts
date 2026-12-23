import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** true khi người dùng tắt hiệu ứng chuyển động trong cài đặt máy (và trong lúc chưa đọc xong cài đặt). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(r => mounted && setReduced(r))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
