"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "./api/client";


export interface ApiState<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  /** Re-run the loader. Keeps the current data on screen while it reloads. */
  reload: () => Promise<void>;
  /** Replace the data locally (e.g. with a mutation's response). */
  setData: (next: T | ((prev: T | undefined) => T)) => void;
}

/** Minimal data loader: runs `load` on mount and whenever `deps` change. */
export function useApi<T>(load: () => Promise<T>, deps: unknown[]): ApiState<T> {
  const [data, setDataState] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loader = useRef(load);
  const run = useRef(0);

  useEffect(() => {
    loader.current = load;
  });

  /** Runs the loader; state is only touched from the promise callbacks. */
  const start = useCallback((onSettled?: () => void) => {
    const id = ++run.current;
    return loader.current().then(
      (result) => {
        if (id !== run.current) return;
        setDataState(result);
        setError(null);
        setLoading(false);
        onSettled?.();
      },
      (err) => {
        if (id !== run.current) return;
        setError(errorMessage(err));
        setLoading(false);
        onSettled?.();
      },
    );
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    await start();
  }, [start]);

  useEffect(() => {
    void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const setData = useCallback((next: T | ((prev: T | undefined) => T)) => {
    setDataState((prev) => (typeof next === "function" ? (next as (p: T | undefined) => T)(prev) : next));
  }, []);

  return { data, error, loading, reload, setData };
}
