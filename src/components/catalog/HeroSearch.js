"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiAward, FiDisc, FiTag, FiX } from "react-icons/fi";
import { MdTwoWheeler } from "react-icons/md";
import { PiArrowUpBold } from "react-icons/pi";
import { Button, GhostInput, Spinner } from "@/components/ui";
import { useStockFilters } from "@/hooks/useStockFilters";
import { findSearchTarget, inlineCompletion, localSuggestions, sizeKey, sizeMatches, tyreHref } from "@/lib/catalog.utils";
import { suggestCatalog } from "@/services/CatalogService";

const MIN_QUERY_LENGTH = 2;
const NO_ITEMS = [];
const SUGGESTION_ROW = "w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm text-zinc-200 hover:bg-orange-500/15 hover:text-white flex items-center justify-between gap-3 group transition-colors";

const GROUPS = [
    { type: "brand", title: "Brands", Icon: FiAward },
    { type: "product", title: "Tyre Models", Icon: FiTag },
    { type: "size", title: "Tyre Sizes", Icon: FiDisc },
    { type: "bike", title: "Compatible Bikes", Icon: MdTwoWheeler },
];

const toSuggestions = (res) => {
    const list = res?.suggestions || [];
    const groups = GROUPS.map((group) => ({
        ...group,
        items: list.filter((s) => s.type === group.type),
    })).filter((g) => g.items.length);
    return groups.length ? groups : null;
};

function SuggestionGroup({ Icon, title, children }) {
    return (
        <div className="mb-2 last:mb-0">
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Icon className="text-sm" />
                <span>{title}</span>
            </div>
            {children}
        </div>
    );
}

// Orange on the numbers the user typed ("100", "90") inside the size, as on the main site
function HighlightedSize({ size, query }) {
    const numbers = [...new Set(query.match(/\d+(?:\.\d+)?/g) || [])].sort((a, b) => b.length - a.length);
    if (!numbers.length) return size;
    const pattern = new RegExp(`(${numbers.map((n) => n.replace(".", "\\.")).join("|")})`, "g");
    return size.split(pattern).map((part, i) =>
        numbers.includes(part) ? <span key={i} className="text-orange-400">{part}</span> : part
    );
}

const SIZE_ROWS_SHOWN = 12;
const SIZE_IN_TEXT = /(\d{2,3}\s*\/\s*\d{1,3}|\d\.\d{2}).*$/;

// Size chips from the autocomplete API, kept only for sizes in trade stock and counted from it
function useSizeChips(apiItems, rows, index) {
    const stockBySize = useMemo(() => {
        const map = new Map();
        for (const p of index) {
            for (const s of p.sizes) {
                const key = sizeKey(s.size);
                const entry = map.get(key) || { label: s.size, count: 0 };
                entry.count += 1;
                map.set(key, entry);
            }
        }
        return map;
    }, [index]);

    return useMemo(() => {
        const seen = new Set();
        const chips = [];
        const push = (label, query) => {
            const key = sizeKey(label);
            const stock = stockBySize.get(key);
            if (!stock || seen.has(key)) return;
            seen.add(key);
            chips.push({ key, label: stock.label, count: stock.count, query: query || stock.label });
        };
        for (const item of apiItems) {
            const label = item.type === "size" && item.text.match(SIZE_IN_TEXT)?.[0];
            if (label) push(label, item.query);
        }
        if (!chips.length) rows.forEach((row) => push(row.size));
        return chips.slice(0, 4);
    }, [apiItems, rows, stockBySize]);
}

function SizeResults({ chips, items, total, query, onChip, onPick, onViewAll }) {
    return (
        <div>
            {chips.length > 0 && (
                <SuggestionGroup Icon={FiDisc} title="Tyre Sizes">
                    <div className="flex flex-wrap gap-1.5 px-3 pb-2 pt-1">
                        {chips.map((chip) => (
                            <button
                                key={chip.key}
                                type="button"
                                onClick={() => onChip(chip)}
                                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] py-1 pl-3 pr-1 text-xs font-bold text-white transition-colors hover:border-orange-500/60 hover:bg-orange-500/15"
                            >
                                <HighlightedSize size={chip.label} query={query} />
                                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">{chip.count}</span>
                            </button>
                        ))}
                    </div>
                </SuggestionGroup>
            )}

            <SuggestionGroup Icon={FiTag} title={`Matching Tyres · ${total}`}>
                <TyreSizeRows items={items} query={query} onPick={onPick} />
            </SuggestionGroup>

            <button
                type="button"
                onClick={onViewAll}
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border-t border-white/10 px-3 pt-2.5 pb-1 text-xs font-bold text-orange-400 transition-colors hover:text-orange-300"
            >
                View all {total} results for &ldquo;{query}&rdquo;
                <FiArrowRight aria-hidden="true" />
            </button>
        </div>
    );
}

function TyreSizeRows({ items, query, onPick }) {
    return (
        <div className="flex flex-col gap-0.5">
            {items.map((item) => (
                <button
                    key={item.id}
                    type="button"
                    onClick={() => onPick(item)}
                    className="w-full text-left px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl text-[13px] sm:text-sm leading-snug text-zinc-100 hover:bg-white/10 active:bg-white/10 flex items-center justify-between gap-2 sm:gap-3 transition-colors"
                >
                    <span className="min-w-0 line-clamp-2 sm:line-clamp-none sm:truncate font-semibold">
                        {item.name} <HighlightedSize size={item.size} query={query} />
                        {item.detail && <span className="text-zinc-300"> {item.detail}</span>}
                    </span>
                    <span className="shrink-0 rounded-full bg-white/15 px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide text-zinc-200">
                        {item.isTube ? "Tube" : "Size"}
                    </span>
                </button>
            ))}
        </div>
    );
}

const PANEL_MAX_HEIGHT = 360;
const PANEL_MIN_HEIGHT = 96;
const HEADER_GAP = 16;
const PANEL_MARGIN = 8;

const headerBottom = () => document.querySelector("header nav")?.getBoundingClientRect().bottom ?? 0;

// Results always open above the search bar, stopping short of the fixed header
function usePanelHeight(anchorRef, active) {
    const [maxHeight, setMaxHeight] = useState(PANEL_MAX_HEIGHT);
    useLayoutEffect(() => {
        if (!active) return;
        const update = () => {
            const rect = anchorRef.current?.getBoundingClientRect();
            if (!rect) return;
            const above = rect.top - PANEL_MARGIN - headerBottom() - HEADER_GAP;
            setMaxHeight(Math.round(Math.max(PANEL_MIN_HEIGHT, Math.min(PANEL_MAX_HEIGHT, above))));
        };
        update();
        window.addEventListener("resize", update);
        window.addEventListener("scroll", update, true);
        return () => {
            window.removeEventListener("resize", update);
            window.removeEventListener("scroll", update, true);
        };
    }, [anchorRef, active]);
    return maxHeight;
}

const DEFAULT_PLACEHOLDER = "Search by tyre size, brand or bike";
const PLACEHOLDER_MS = 3000;

function useRotatingPlaceholder(examples) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (examples.length < 2) return;
        const timer = setInterval(() => setI((n) => (n + 1) % examples.length), PLACEHOLDER_MS);
        return () => clearInterval(timer);
    }, [examples.length]);
    return examples.length ? `Search "${examples[i % examples.length]}"` : DEFAULT_PLACEHOLDER;
}

function SearchBox({ initialQuery, onSearch, index, tradePaths, examples = [] }) {
    const router = useRouter();
    const [text, setText] = useState(initialQuery || "");
    const [result, setResult] = useState({ items: [], loading: false });
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const placeholder = useRotatingPlaceholder(examples);

    const query = text.trim();
    const canSuggest = query.length >= MIN_QUERY_LENGTH;
    const apiItems = canSuggest ? result.items : NO_ITEMS;
    const suggestions = useMemo(() => toSuggestions({ suggestions: apiItems }), [apiItems]);
    const loading = canSuggest && result.loading;
    const sizeResults = useMemo(() => {
        const rows = canSuggest ? sizeMatches(index, query) : [];
        const ranked = apiItems.filter((s) => s.type === "product" && s.path).map((s) => s.path);
        const rank = (row) => (ranked.includes(row.path) ? ranked.indexOf(row.path) : ranked.length);
        return ranked.length ? [...rows].sort((a, b) => rank(a) - rank(b)) : rows;
    }, [canSuggest, index, query, apiItems]);
    const sizeChips = useSizeChips(apiItems, sizeResults, index);
    const completion = useMemo(() => {
        const sizes = /\d/.test(query) ? [...sizeChips.flatMap((c) => [c.query, c.label]), ...sizeResults.map((r) => r.size)] : [];
        return inlineCompletion(text, [...sizes, ...apiItems.map((s) => s.text), ...examples]);
    }, [text, query, sizeChips, sizeResults, apiItems, examples]);
    const hasResults = Boolean(sizeResults.length || suggestions);
    const formRef = useRef(null);
    const panelHeight = usePanelHeight(formRef, open && hasResults);

    useEffect(() => {
        if (!canSuggest) return;
        let current = true;
        const timer = setTimeout(async () => {
            const local = localSuggestions(index, query);
            setResult({ items: local, loading: true });
            const smart = await suggestCatalog(query, { limit: 12 });
            if (current) setResult({ items: smart?.suggestions?.length ? smart.suggestions : local, loading: false });
        }, 280);
        return () => {
            current = false;
            clearTimeout(timer);
        };
    }, [query, canSuggest, index]);

    useEffect(() => {
        const onPointerDown = (e) => {
            if (!containerRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", onPointerDown);
        return () => document.removeEventListener("mousedown", onPointerDown);
    }, []);

    const search = (value) => {
        setOpen(false);
        onSearch(value.trim());
    };

    const submit = () => {
        if (!query) return inputRef.current?.focus();
        const target = findSearchTarget(index, text);
        if (!target) return search(text);
        setOpen(false);
        router.push(target);
    };

    const handleClear = () => {
        setText("");
        setOpen(false);
        if (initialQuery) onSearch("");
        inputRef.current?.focus();
    };

    const handleInputChange = (e) => {
        const val = e.target.value;
        setText(val);
        setOpen(Boolean(val.trim()));
        if (!val.trim() && initialQuery) onSearch("");
    };

    const pick = (item) => {
        if (item.path && tradePaths.has(item.path)) {
            setOpen(false);
            router.push(item.path);
            return;
        }
        search(item.query || item.text);
    };

    return (
        <div ref={containerRef} className="relative w-full">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                }}
                role="search"
                ref={formRef}
                className="relative"
            >
                <div className="relative flex items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 sm:p-2 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] focus-within:border-orange-500/70 focus-within:ring-4 focus-within:ring-orange-500/15 transition-all">
                    <GhostInput
                        ref={inputRef}
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        value={text}
                        completion={completion?.rest}
                        onAccept={() => {
                            setText(completion.text);
                            setOpen(true);
                        }}
                        onChange={handleInputChange}
                        onFocus={() => {
                            if (canSuggest) setOpen(true);
                        }}
                        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                        placeholder={placeholder}
                        aria-label="Search motorcycle tyres by size, brand or bike"
                        className="bg-transparent pl-3.5 pr-1 sm:pl-4 py-2 sm:py-2.5 text-sm sm:text-base text-white placeholder:text-zinc-400 outline-none"
                    />
                    {text && (
                        <Button variant="subtle" size="sm" iconOnly pill onClick={handleClear} aria-label="Clear search" icon={<FiX />} />
                    )}
                    <Button
                        type="submit"
                        variant={query ? "primary" : "secondary"}
                        size="md"
                        iconOnly
                        pill
                        aria-label="Search"
                        icon={loading ? <Spinner size="sm" tone="white" label="Searching" /> : <PiArrowUpBold />}
                    />
                </div>
                <div className="mx-auto mt-[-1px] h-[2px] w-32 sm:w-48 bg-gradient-to-r from-transparent via-orange-500 to-transparent blur-[1px]" />
            </form>

            {open && hasResults && (
                <div
                    style={{ maxHeight: panelHeight }}
                    className={`absolute left-0 right-0 z-50 rounded-3xl border border-white/20 bg-zinc-600/40 backdrop-blur-2xl backdrop-saturate-150 p-2.5 sm:p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] bottom-full mb-2 overflow-y-auto overscroll-contain`}
                >
                    {sizeResults.length ? (
                        <SizeResults
                            chips={sizeChips}
                            items={sizeResults.slice(0, SIZE_ROWS_SHOWN)}
                            total={sizeResults.length}
                            query={query}
                            onChip={(chip) => search(chip.query)}
                            onPick={(item) => {
                                setOpen(false);
                                router.push(item.path);
                            }}
                            onViewAll={() => search(text)}
                        />
                    ) : suggestions.map(({ type, title, Icon, items }) => (
                        <SuggestionGroup key={type} Icon={Icon} title={title}>
                            {items.map((item, idx) => (
                                <button
                                    key={`${type}-${item.id || item.query}-${idx}`}
                                    type="button"
                                    onClick={() => pick(item)}
                                    className={SUGGESTION_ROW}
                                >
                                    <span className={`font-semibold truncate ${type === "size" ? "font-mono" : ""}`}>
                                        {item.text}
                                    </span>
                                    {item.path && tradePaths.has(item.path) ? (
                                        <span className="shrink-0 text-[11px] font-bold text-orange-400/90">
                                            View tyre
                                        </span>
                                    ) : type === "size" && item.count > 0 ? (
                                        <span className="shrink-0 text-[11px] text-zinc-400 group-hover:text-zinc-200">
                                            {item.count} tyres
                                        </span>
                                    ) : null}
                                </button>
                            ))}
                        </SuggestionGroup>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function HeroSearch({ searchIndex = [], examples = [] }) {
    const [filters, setFilters] = useStockFilters();
    const [paths] = useState(
        () => new Set(searchIndex.flatMap((p) => [tyreHref(p), ...p.sizes.map((s) => tyreHref(p, s))]))
    );
    return (
        <SearchBox
            key={filters.query}
            initialQuery={filters.query}
            index={searchIndex}
            tradePaths={paths}
            examples={examples}
            onSearch={(query) => setFilters({ query })}
        />
    );
}
