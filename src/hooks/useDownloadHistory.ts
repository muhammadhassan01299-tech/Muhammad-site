import { useCallback, useEffect, useState } from "react";

type DownloadRecord = { slug: string; title: string; time: string };
const STORAGE_KEY = "wali-digital-universe-downloads-v1";

export function useDownloadHistory() {
  const [items, setItems] = useState<DownloadRecord[]>([]);

  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(value)) setItems(value.slice(0, 10) as DownloadRecord[]);
    } catch {
      setItems([]);
    }
  }, []);

  const recordDownload = useCallback((slug: string, title: string) => {
    setItems((previous) => {
      const next = [{ slug, title, time: new Date().toISOString() }, ...previous].slice(0, 10);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local storage may be unavailable */ }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* local storage may be unavailable */ }
    setItems([]);
  }, []);

  return { items, recordDownload, history: { items, clear } };
}
