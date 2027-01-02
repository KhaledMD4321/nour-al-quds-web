"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface RfqItem {
  /** Unique key: `${systemSlug}::${rowId}` */
  key: string;
  systemSlug: string;
  systemName: string;
  brandLabel: string;
  itemName: string;
  diameters: string[];
  unit: string;
}

interface RfqContextValue {
  items: RfqItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  hasItem: (key: string) => boolean;
  toggleItem: (item: RfqItem) => void;
  addMany: (newItems: RfqItem[]) => void;
  removeItem: (key: string) => void;
  clearAll: () => void;
  updateDiameters: (key: string, diameters: string[]) => void;
}

const STORAGE_KEY = "nq_rfq_tray_v1";

const RfqContext = createContext<RfqContextValue | null>(null);

export function RfqProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<RfqItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate safely after mount to guarantee zero SSR/client mismatch.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(
            parsed.filter(
              (x): x is RfqItem =>
                Boolean(x) &&
                typeof x.key === "string" &&
                typeof x.systemSlug === "string" &&
                typeof x.itemName === "string" &&
                Array.isArray(x.diameters),
            ),
          );
        }
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }, [items, hydrated]);

  const hasItem = useCallback(
    (key: string) => items.some((i) => i.key === key),
    [items],
  );

  const toggleItem = useCallback((item: RfqItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.key === item.key);
      if (exists) return prev.filter((i) => i.key !== item.key);
      return [...prev, item];
    });
  }, []);

  const addMany = useCallback((newItems: RfqItem[]) => {
    setItems((prev) => {
      const map = new Map(prev.map((i) => [i.key, i]));
      for (const item of newItems) {
        map.set(item.key, item);
      }
      return Array.from(map.values());
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    setDrawerOpen(false);
  }, []);

  const updateDiameters = useCallback((key: string, diameters: string[]) => {
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, diameters } : i)),
    );
  }, []);

  const value = useMemo(
    () => ({
      items,
      drawerOpen,
      setDrawerOpen,
      hasItem,
      toggleItem,
      addMany,
      removeItem,
      clearAll,
      updateDiameters,
    }),
    [
      items,
      drawerOpen,
      hasItem,
      toggleItem,
      addMany,
      removeItem,
      clearAll,
      updateDiameters,
    ],
  );

  return <RfqContext.Provider value={value}>{children}</RfqContext.Provider>;
}

export function useRfq(): RfqContextValue {
  const ctx = useContext(RfqContext);
  if (!ctx) {
    throw new Error("useRfq must be used within <RfqProvider>");
  }
  return ctx;
}
