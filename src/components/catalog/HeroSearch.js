"use client";

import { useStockFilters } from "@/hooks/useStockFilters";
import CatalogSearchBox from "./CatalogSearchBox";

export default function HeroSearch({ searchIndex = [], examples = [] }) {
    const [filters, setFilters] = useStockFilters();

    return (
        <CatalogSearchBox
            key={filters.query}
            variant="hero"
            initialQuery={filters.query}
            index={searchIndex}
            examples={examples}
            onSearch={(query) => setFilters({ query })}
        />
    );
}
