"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { FiArrowRight, FiAward, FiDisc, FiSearch, FiTag, FiX } from "react-icons/fi";
import { MdTwoWheeler } from "react-icons/md";
import { PiArrowUpBold } from "react-icons/pi";
import { Button, GhostInput, Spinner } from "@/components/ui";
import { findSearchTarget, inlineCompletion, localSuggestions, sizeKey, sizeMatches, tyreHref } from "@/lib/catalog.utils";
import { formatINR } from "@/lib/format";
import { suggestCatalog } from "@/services/CatalogService";
import { selectIsApproved, useAuthStore } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import { SearchSizeModal } from "./SizeDetailModal";
import { ROW_HOVER } from "./StockRow";

const MIN_QUERY_LENGTH = 2;
const NO_ITEMS = [];
const SUGGESTION_ROW =
    "w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm text-zinc-200 hover:bg-orange-500/15 hover:text-white flex items-center justify-between gap-3 group transition-colors";

const HEADER_PLACEHOLDERS = [
    'Search "110/70-17"...',
    'Search "140/70 R17 Rear"...',
    'Search "Pirelli Diablo Rosso IV"...',
    'Search "Michelin Road 6"...',
    'Search "Apollo Alpha H1"...',
    'Search "CEAT SportRad"...',
    "Search by size, brand or bike...",
];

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
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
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
        numbers.includes(part) ? <span key={i} className="text-orange-500">{part}</span> : part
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

function SizeResults({ chips, items, total, query, prices, onChip, onPick, onViewAll }) {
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
                <TyreSizeRows items={items} query={query} prices={prices} onPick={onPick} />
            </SuggestionGroup>

            <button
                type="button"
                onClick={onViewAll}
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border-t border-white/10 px-3 pt-2.5 pb-1 text-xs font-bold text-orange-500 transition-colors"
            >
                View all {total} results for &ldquo;{query}&rdquo;
                <FiArrowRight aria-hidden="true" />
            </button>
        </div>
    );
}

// prices: trade price per size id, only for approved dealers, so a size search answers "what does it cost" right away.
function TyreSizeRows({ items, query, prices, onPick }) {
    return (
        <div className="flex flex-col gap-0.5">
            {items.map((item) => (
                <button
                    key={item.id}
                    type="button"
                    onClick={() => onPick(item)}
                    className={clsx(
                        "w-full text-left px-2.5 sm:px-3 py-2 sm:py-2.5 text-[13px] sm:text-sm leading-snug text-zinc-100 flex items-center justify-between gap-2 sm:gap-3",
                        ROW_HOVER
                    )}
                >
                    <span className="min-w-0 line-clamp-2 sm:line-clamp-none sm:truncate font-semibold">
                        {item.name} <HighlightedSize size={item.size} query={query} />
                        {item.detail && <span className="text-zinc-300"> {item.detail}</span>}
                    </span>
                    {prices?.[item.id] ? (
                        <span className="shrink-0 text-[13px] sm:text-sm font-black tabular-nums text-white">{formatINR(prices[item.id])}</span>
                    ) : (
                        <span className="shrink-0 rounded-full bg-white/15 px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide text-zinc-200">
                            {item.isTube ? "Tube" : "Size"}
                        </span>
                    )}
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

// Hero search opens upward, stopping short of the fixed header.
function useUpwardPanelHeight(anchorRef, active) {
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

// Typewriter placeholder effect matching www.torqueblock.com header search.
function useTypewriterPlaceholder(phrases, paused) {
    const [phraseIdx, setPhraseIdx] = useState(0);
    const [charIdx, setCharIdx] = useState(phrases[0]?.length || 0);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (paused || !phrases.length) return;
        const current = phrases[phraseIdx % phrases.length];

        if (!deleting && charIdx === current.length) {
            const pause = setTimeout(() => setDeleting(true), 2500);
            return () => clearTimeout(pause);
        }

        if (deleting && charIdx === 0) {
            const next = setTimeout(() => {
                setDeleting(false);
                setPhraseIdx((p) => (p + 1) % phrases.length);
            }, 60);
            return () => clearTimeout(next);
        }

        const step = setTimeout(() => {
            setCharIdx((c) => c + (deleting ? -1 : 1));
        }, deleting ? 30 : 60);
        return () => clearTimeout(step);
    }, [phrases, phraseIdx, charIdx, deleting, paused]);

    const active = phrases[phraseIdx % phrases.length] || "";
    return active.slice(0, charIdx);
}

export default function CatalogSearchBox({
    initialQuery = "",
    onSearch,
    onNavigate,
    index = [],
    examples = [],
    variant = "hero", // "hero" | "header"
    autoFocus = false,
    enableShortcut = false,
    className,
}) {
    const router = useRouter();
    const isApproved = useAuthStore(selectIsApproved);
    const tradePrices = useCatalogStore((s) => s.tradePrices);
    const loadTradePrices = useCatalogStore((s) => s.loadTradePrices);
    const isHeader = variant === "header";
    const [text, setText] = useState(initialQuery || "");
    const [focused, setFocused] = useState(false);
    const [result, setResult] = useState({ items: [], loading: false });
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const formRef = useRef(null);

    const resolvedPaths = useMemo(
        () => new Set(index.flatMap((p) => [tyreHref(p), ...(p.sizes || []).map((s) => tyreHref(p, s))].filter(Boolean))),
        [index]
    );
    // Size page path -> that size, so picking a size result opens its size card instead of leaving the page.
    const sizesByPath = useMemo(
        () => new Map(index.flatMap((p) => (p.sizes || []).map((s) => [tyreHref(p, s), { product: p, size: s }]))),
        [index]
    );
    const [pickedSize, setPickedSize] = useState(null);

    const headerPhrases = useMemo(() => {
        const brandPhrases = examples.slice(0, 4).map((b) => `Search "${b}"...`);
        return [...HEADER_PLACEHOLDERS.slice(0, 4), ...brandPhrases, ...HEADER_PLACEHOLDERS.slice(4)];
    }, [examples]);

    const rotatingPlaceholder = useRotatingPlaceholder(examples);
    const typingPlaceholder = useTypewriterPlaceholder(headerPhrases, !isHeader || focused || text.length > 0);
    const placeholder = isHeader ? typingPlaceholder : rotatingPlaceholder;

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
    const upwardMaxHeight = useUpwardPanelHeight(formRef, !isHeader && open && hasResults);

    useEffect(() => {
        if (autoFocus) inputRef.current?.focus();
    }, [autoFocus]);

    useEffect(() => {
        if (open && isApproved) loadTradePrices();
    }, [open, isApproved, loadTradePrices]);

    useEffect(() => {
        if (!enableShortcut) return;
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                inputRef.current?.focus();
                return;
            }
            if (
                e.key === "/" &&
                document.activeElement &&
                !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) &&
                !document.activeElement.isContentEditable
            ) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [enableShortcut]);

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

    const navigateTo = (href) => {
        setOpen(false);
        onNavigate?.();
        router.push(href);
    };

    // A size opens the same card as a row in "Available Tyre Sizes"; a tyre model opens its page.
    const openResult = (path) => {
        const picked = sizesByPath.get(path);
        if (!picked) return navigateTo(path);
        setOpen(false);
        setPickedSize(picked);
    };

    const search = (value) => {
        setOpen(false);
        onNavigate?.();
        onSearch?.(value.trim());
    };

    const submit = () => {
        if (!query) return inputRef.current?.focus();
        const target = findSearchTarget(index, text);
        if (!target) return search(text);
        navigateTo(target);
    };

    const handleClear = () => {
        setText("");
        setOpen(false);
        if (initialQuery) onSearch?.("");
        inputRef.current?.focus();
    };

    const handleInputChange = (e) => {
        const val = e.target.value;
        setText(val);
        setOpen(Boolean(val.trim()));
        if (!val.trim() && initialQuery) onSearch?.("");
    };

    const pick = (item) => {
        if (item.path && resolvedPaths.has(item.path)) {
            openResult(item.path);
            return;
        }
        search(item.query || item.text);
    };

    return (
        <div ref={containerRef} className={clsx("relative w-full", className)}>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                }}
                role="search"
                ref={formRef}
                className="relative"
            >
                {isHeader ? (
                    <div
                        onClick={() => inputRef.current?.focus()}
                        className="relative flex items-center w-full rounded-full border border-white/30 bg-white/10 px-3 lg:px-4 py-1.5 sm:py-2 transition-all duration-300 cursor-text hover:bg-white/20 hover:border-white/50 hover:shadow-sm focus-within:bg-white/20 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:shadow-md"
                    >
                        <FiSearch aria-hidden="true" className="mr-1.5 md:mr-2.5 shrink-0 text-base md:text-lg text-white" />
                        <GhostInput
                            ref={inputRef}
                            type="text"
                            inputMode="search"
                            enterKeyHint="search"
                            autoComplete="off"
                            spellCheck={false}
                            value={text}
                            completion={completion?.rest}
                            onAccept={() => {
                                setText(completion.text);
                                setOpen(true);
                            }}
                            onChange={handleInputChange}
                            onFocus={() => {
                                setFocused(true);
                                if (canSuggest) setOpen(true);
                            }}
                            onBlur={() => setFocused(false)}
                            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                            placeholder={placeholder}
                            aria-label="Search motorcycle tyres by size, brand or bike"
                            className="bg-transparent text-xs md:text-sm text-white placeholder:text-white/70 outline-none truncate"
                        />
                        {loading ? (
                            <Spinner size="sm" tone="white" label="Searching" />
                        ) : text ? (
                            <button
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleClear();
                                }}
                                aria-label="Clear search"
                                className="ml-1 shrink-0 rounded-full p-1 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
                            >
                                <FiX className="text-sm md:text-base" />
                            </button>
                        ) : null}
                    </div>
                ) : (
                    <>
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
                                    setFocused(true);
                                    if (canSuggest) setOpen(true);
                                }}
                                onBlur={() => setFocused(false)}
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
                    </>
                )}
            </form>

            {open && hasResults && (
                <div
                    style={isHeader ? undefined : { maxHeight: upwardMaxHeight }}
                    className={clsx(
                        "z-50 overflow-y-auto overscroll-contain p-2.5 sm:p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.75)]",
                        isHeader
                            ? "fixed inset-x-3 top-[86px] sm:inset-x-auto sm:absolute sm:left-0 sm:right-0 sm:top-full sm:mt-2 sm:min-w-[340px] max-h-[min(400px,calc(100vh-6.5rem))] rounded-2xl border border-white/20 bg-[#0E1118]/95 backdrop-blur-2xl"
                            : "absolute left-0 right-0 bottom-full mb-2 rounded-3xl border border-white/20 bg-zinc-600/40 backdrop-blur-2xl backdrop-saturate-150"
                    )}
                >
                    {sizeResults.length ? (
                        <SizeResults
                            chips={sizeChips}
                            items={sizeResults.slice(0, SIZE_ROWS_SHOWN)}
                            total={sizeResults.length}
                            query={query}
                            prices={isApproved ? tradePrices : null}
                            onChip={(chip) => search(chip.query)}
                            onPick={(item) => openResult(item.path)}
                            onViewAll={() => search(text)}
                        />
                    ) : (
                        suggestions.map(({ type, title, Icon, items }) => (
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
                                        {item.path && resolvedPaths.has(item.path) ? (
                                            <span className="shrink-0 text-[11px] font-bold text-orange-500/90">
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
                        ))
                    )}
                </div>
            )}

            {pickedSize && (
                <SearchSizeModal product={pickedSize.product} size={pickedSize.size} onClose={() => setPickedSize(null)} />
            )}
        </div>
    );
}
