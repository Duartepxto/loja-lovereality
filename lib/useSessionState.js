"use client";

import { useEffect, useState } from "react";

export function useSessionState(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setValue(parsed);
      }
    } catch {
      // The store still works in memory when browser storage is unavailable.
    } finally {
      setLoaded(true);
    }
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep using the in-memory state.
    }
  }, [key, loaded, value]);

  return [value, setValue, loaded];
}
