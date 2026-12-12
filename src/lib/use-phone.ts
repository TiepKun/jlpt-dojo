'use client';
import {useMediaQuery} from '@astryxdesign/core/hooks';

/** true dưới 768px: khớp mốc AppShell chuyển sang menu điện thoại. */
export function useIsPhone() {
  return useMediaQuery('(max-width: 767px)');
}
