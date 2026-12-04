"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";

const LoadingContext = createContext(null);
const minimumDisplayMs = 650;

function LoaderMark() {
  const { t } = useLanguage();
  return (
    <div className="store-loader" role="status" aria-label={t("Loading shop")}>
      <span className="store-loader__wordmark" aria-hidden="true">LoveReality<sup>®</sup></span>
      <span className="store-loader__track" aria-hidden="true" />
    </div>
  );
}

export function StoreLoadingProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const pending = useRef(0);
  const shownAt = useRef(0);
  const hideTimer = useRef(null);

  const begin = useCallback(() => {
    clearTimeout(hideTimer.current);
    if (pending.current === 0) {
      shownAt.current = performance.now();
      setVisible(true);
    }
    pending.current += 1;

    return () => {
      pending.current -= 1;
      if (pending.current > 0) return;
      const remaining = Math.max(0, minimumDisplayMs - (performance.now() - shownAt.current));
      hideTimer.current = setTimeout(() => setVisible(false), remaining);
    };
  }, []);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  return (
    <LoadingContext.Provider value={begin}>
      <div inert={visible}>{children}</div>
      {visible && <LoaderMark />}
    </LoadingContext.Provider>
  );
}

export function StoreLoading() {
  const begin = useContext(LoadingContext);
  useLayoutEffect(() => begin?.(), [begin]);
  return begin ? null : <LoaderMark />;
}
