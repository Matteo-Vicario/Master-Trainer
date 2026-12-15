import { useCallback, useEffect, useState } from 'react';

export type ViewMode = 'mobile' | 'desktop';
export type ViewModePreference = 'auto' | ViewMode;

export const VIEW_MODE_OVERRIDE_KEY = 'hsk_view_mode_override_v1';

const MOBILE_UA_REGEX =
  /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;

/**
 * Automatically detects whether the user is connecting from a mobile phone
 * vs. a desktop/PC browser using viewport width, coarse touch pointer, and UA.
 */
export function detectIsMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;

  const width = window.innerWidth;
  if (width < 768) return true;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isMobileUa = MOBILE_UA_REGEX.test(ua) && !/iPad/i.test(ua);
  if (isMobileUa && width < 1024) return true;

  const hasCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  if (hasCoarsePointer && width < 900) return true;

  return false;
}

export function loadViewModeOverride(): ViewMode | null {
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_OVERRIDE_KEY);
    if (raw === 'mobile' || raw === 'desktop') return raw;
    return null;
  } catch {
    return null;
  }
}

export function saveViewModeOverride(mode: ViewMode | null): void {
  try {
    if (mode === null) {
      window.localStorage.removeItem(VIEW_MODE_OVERRIDE_KEY);
    } else {
      window.localStorage.setItem(VIEW_MODE_OVERRIDE_KEY, mode);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function useDeviceViewMode() {
  const [detectedMobile, setDetectedMobile] = useState<boolean>(() =>
    detectIsMobileDevice()
  );
  const [manualOverride, setManualOverride] = useState<ViewMode | null>(() =>
    loadViewModeOverride()
  );

  useEffect(() => {
    const handleResize = () => {
      setDetectedMobile(detectIsMobileDevice());
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const detectedMode: ViewMode = detectedMobile ? 'mobile' : 'desktop';
  const viewMode: ViewMode = manualOverride ?? detectedMode;
  const isMobileView = viewMode === 'mobile';
  const isManualOverride = manualOverride !== null;

  const setViewModePreference = useCallback((pref: ViewModePreference) => {
    if (pref === 'auto') {
      setManualOverride(null);
      saveViewModeOverride(null);
    } else {
      setManualOverride(pref);
      saveViewModeOverride(pref);
    }
  }, []);

  const toggleViewMode = useCallback(() => {
    const next: ViewMode = viewMode === 'mobile' ? 'desktop' : 'mobile';
    setManualOverride(next);
    saveViewModeOverride(next);
  }, [viewMode]);

  return {
    viewMode,
    detectedMode,
    isMobileView,
    isManualOverride,
    manualOverride,
    toggleViewMode,
    setViewModePreference,
  };
}
