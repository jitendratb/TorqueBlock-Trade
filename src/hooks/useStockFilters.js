"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { create } from "zustand";
import { EMPTY_FILTERS, openStock, readFilters } from "@/lib/catalog.utils";

// `synced` stays false until the first URL sync, so the server render and hydration take the filters from the URL
// and a /?brand=CEAT link shows CEAT straight away instead of the full list first.
const useFilterStore = create(() => ({ filters: EMPTY_FILTERS, synced: false }));

export function useStockFilters() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlFilters = useMemo(() => readFilters(searchParams), [searchParams]);
    const stored = useFilterStore((s) => s.filters);
    const synced = useFilterStore((s) => s.synced);

    // Sync from the URL on mount and on browser navigation
    useEffect(() => {
        useFilterStore.setState({ filters: urlFilters, synced: true });
    }, [urlFilters]);

    const setFilters = useCallback(
        (patch) => {
            const current = useFilterStore.getState().filters;
            const nextFilters = { ...current, ...(typeof patch === "function" ? patch(current) : patch) };

            // Update client state first so the list re-renders instantly, then the URL.
            useFilterStore.setState({ filters: nextFilters, synced: true });
            openStock(router, nextFilters);
        },
        [router]
    );

    return [synced ? stored : urlFilters, setFilters];
}

export default useStockFilters;
