"use client";

import { useState, useCallback } from "react";
import { useToast } from "@/components/Toast";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });
  const { addToast } = useToast();
  const execute = useCallback(
    async (url: string, options?: RequestInit) => {
      setState({ data: null, loading: true, error: null });
      try {
        const res = await fetch(url, {
          headers: { "Content-Type": "application/json" },
          ...options,
        });
        if (!res.ok) {
          const err: unknown = await res.json().catch(() => ({ error: "Request failed" }));
          const message = typeof err === "object" && err !== null && "error" in err && typeof err.error === "string"
            ? err.error
            : `HTTP ${res.status}`;
          throw new Error(message);
        }
        const data = await res.json();
        setState({ data, loading: false, error: null });
        return data;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "An unexpected error occurred";
        setState({ data: null, loading: false, error: msg });
        addToast(msg, "error");
        return null;
      }
    },
    [addToast]
  );

  const get = useCallback(
    (url: string) => execute(url, { method: "GET" }),
    [execute]
  );

  const post = useCallback(
    (url: string, body: unknown) => execute(url, { method: "POST", body: JSON.stringify(body) }),
    [execute]
  );

  const patch = useCallback(
    (url: string, body: unknown) => execute(url, { method: "PATCH", body: JSON.stringify(body) }),
    [execute]
  );

  const reset = useCallback(() => setState({ data: null, loading: false, error: null }), []);

  return { ...state, execute, get, post, patch, reset };
}
