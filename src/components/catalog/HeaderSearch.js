"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { stockHref, tyreHref } from "@/lib/catalog.utils";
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
    const [paths] = useState(
        () => new Set(searchIndex.flatMap((p) => [tyreHref(p), ...p.sizes.map((s) => tyreHref(p, s))].filter(Boolean)))
    );

    return (
        <CatalogSearchBox
            variant="header"
            index={searchIndex}
            tradePaths={paths}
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

