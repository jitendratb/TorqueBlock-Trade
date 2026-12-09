"use client";

import { useRouter } from "next/navigation";
import { stockHref } from "@/lib/catalog.utils";
import CatalogSearchBox from "./CatalogSearchBox";

export default function HeaderSearch({
    searchIndex = [],
    examples = [],
    autoFocus = false,
    enableShortcut = false,
    onNavigate,
    className,
}) {
    const router = useRouter();

    return (
        <CatalogSearchBox
            variant="header"
            index={searchIndex}
            examples={examples}
            autoFocus={autoFocus}
            enableShortcut={enableShortcut}
            onNavigate={onNavigate}
            onSearch={(query) => {
                onNavigate?.();
                router.push(stockHref({ query }));
            }}
            className={className}
        />
    );
}

