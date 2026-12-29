"use client";

import { useEffect, useState } from "react";
import { adminApi, type PaginationMeta } from "@/lib/admin-api-client";
import { adminErrorMessage } from "@/features/admin/lib/list-query";

type ListState<T> = {
  url: string;
  items: T[];
  meta?: PaginationMeta;
  loading: boolean;
  error: string | null;
};

export function useAdminList<T>(url: string) {
  const [state, setState] = useState<ListState<T>>({
    url: "",
    items: [],
    meta: undefined,
    loading: true,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshLoading, setRefreshLoading] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi<T[]>(url)
      .then((result) => {
        if (!active) return;
        setState({
          url,
          items: result.data ?? [],
          meta: result.meta,
          loading: false,
          error: null,
        });
        setRefreshLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          url,
          items: [],
          meta: undefined,
          loading: false,
          error: adminErrorMessage(error, "The list could not be loaded."),
        });
        setRefreshLoading(false);
      });
    return () => {
      active = false;
    };
  }, [url, reloadKey]);

  const loading = state.url !== url || state.loading || refreshLoading;

  function reload() {
    setRefreshLoading(true);
    setReloadKey((key) => key + 1);
  }

  return {
    items: state.items,
    meta: state.meta,
    loading,
    error: state.error,
    reload,
  };
}
