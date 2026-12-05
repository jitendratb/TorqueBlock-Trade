"use client";

import { useState } from "react";
import { useStockFilters } from "@/hooks/useStockFilters";
import { tyreHref } from "@/lib/catalog.utils";
import CatalogSearchBox from "./CatalogSearchBox";

export default function HeroSearch({ searchIndex = [], examples = [] }) {
    const [filters, setFilters] = useStockFilters();
    const [paths] = useState(
        () => new Set(searchIndex.flatMap((p) => [tyreHref(p), ...p.sizes.map((s) => tyreHref(p, s))].filter(Boolean)))
    );

    return (
        <CatalogSearchBox
            key={filters.query}
            variant="hero"
            initialQuery={filters.query}
            index={searchIndex}
            tradePaths={paths}
            examples={examples}
            onSearch={(query) => setFilters({ query })}
        />
    );
}
