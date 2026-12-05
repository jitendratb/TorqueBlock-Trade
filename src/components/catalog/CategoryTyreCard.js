"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import clsx from "clsx";
import { BsLightningChargeFill } from "react-icons/bs";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiLock } from "react-icons/fi";
import { Button, CustomImage } from "@/components/ui";
import useCardLink from "@/hooks/useCardLink";
import useImageCarousel from "@/hooks/useImageCarousel";
import { useInView } from "@/hooks/useInView";
import { useProductFamily } from "@/hooks/useProductFamily";
import { tyreHref } from "@/lib/catalog.utils";
import { formatINR } from "@/lib/format";
import { extractProductImages } from "@/lib/image";
import { useUiStore } from "@/store/uiStore";
import StockBadge from "./StockBadge";

function getOverallAvailability(sizes = []) {
    if (sizes.some((s) => s.availability === "in_stock")) return "in";
    if (sizes.some((s) => s.availability === "backorder")) return "limited";
    return "out";
}

function CategoryTyreCard({ product, isApproved, tradePrices, className }) {
    const href = tyreHref(product);
    const openCard = useCardLink(href);
    const openLogin = useUiStore((s) => s.openLogin);
    const [cardRef, nearViewport] = useInView();
    const familyData = useProductFamily(product?.identifier, { enabled: nearViewport });

    const allImages = useMemo(() => extractProductImages(product, familyData), [product, familyData]);
    const carousel = useImageCarousel(allImages);

    const sizes = useMemo(() => product.sizes || [], [product.sizes]);
    const overallAvailability = useMemo(() => getOverallAvailability(sizes), [sizes]);

    const priceRange = useMemo(() => {
        const prices = sizes
            .map((s) => tradePrices?.[s.id] ?? s.tradePrice)
            .filter((p) => typeof p === "number" && p > 0);
        if (!prices.length) return null;
        return { min: Math.min(...prices), max: Math.max(...prices) };
    }, [sizes, tradePrices]);

    const sizeSummary = useMemo(() => {
        if (!sizes.length) return "No sizes listed";
        const preview = sizes.slice(0, 2).map((s) => s.size).join(" · ");
        const extra = sizes.length > 2 ? ` +${sizes.length - 2}` : "";
        return `${sizes.length} ${sizes.length === 1 ? "size" : "sizes"} — ${preview}${extra}`;
    }, [sizes]);

    return (
        <article
            ref={cardRef}
            onClick={openCard}
            onAuxClick={openCard}
            className={clsx(
                "group/card relative mt-1 flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-orange-500/35 hover:bg-white/[0.1] hover:shadow-[0_0_30px_rgba(249,115,22,0.15)]",
                href && "cursor-pointer",
                className
            )}
        >
            <div className="relative flex h-[195px] sm:h-[205px] w-full items-center justify-center overflow-hidden p-4 select-none">
                <CustomImage
                    src={carousel.current}
                    alt={`${product.name} - photo ${carousel.index + 1}`}
                    fill
                    sizes="(max-width: 768px) 280px, 300px"
                    imageClassName="object-contain p-4 transition-transform duration-700 group-hover/card:scale-110"
                />

                <StockBadge
                    availability={overallAvailability}
                    className="absolute top-3.5 right-3.5 z-10 backdrop-blur-md"
                />

                {carousel.hasMany && (
                    <>
                        <Button
                            variant="overlay"
                            size="xs"
                            iconOnly
                            pill
                            onClick={carousel.prev}
                            aria-label="Previous tyre image"
                            icon={<FiChevronLeft />}
                            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100 focus:opacity-100"
                        />
                        <Button
                            variant="overlay"
                            size="xs"
                            iconOnly
                            pill
                            onClick={carousel.next}
                            aria-label="Next tyre image"
                            icon={<FiChevronRight />}
                            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100 focus:opacity-100"
                        />
                    </>
                )}
            </div>

            <div className="relative flex flex-1 flex-col justify-between gap-2.5 p-4">
                <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            <BsLightningChargeFill aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            <span className="truncate">{product.category?.name || "Performance Tyre"}</span>
                        </span>
                        {product.brand?.name && (
                            <span className="shrink-0 rounded-lg border border-orange-500/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-400">
                                {product.brand.name}
                            </span>
                        )}
                    </div>

                    <h3 className="line-clamp-1 text-lg md:text-xl font-black leading-tight tracking-tight text-white transition-colors duration-300 group-hover/card:text-orange-400">
                        {href ? (
                            <Link href={href} className="hover:text-orange-400">
                                {product.name}
                            </Link>
                        ) : (
                            product.name
                        )}
                    </h3>

                    <p className="truncate text-[11px] font-medium text-zinc-400">
                        {sizeSummary}
                    </p>
                </div>

                <div className="flex items-end justify-between gap-3 border-t border-white/10 pt-2.5">
                    <div className="min-w-0 flex flex-col">
                        {isApproved ? (
                            priceRange ? (
                                <>
                                    <span className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                        {priceRange.min !== priceRange.max ? "Starts At" : "Trade Price"}
                                    </span>
                                    <span className="text-xl md:text-2xl font-black leading-none tracking-tight text-white tabular-nums">
                                        {formatINR(priceRange.min)}
                                    </span>
                                </>
                            ) : (
                                <span className="text-xs font-semibold text-zinc-400">Price on request</span>
                            )
                        ) : (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openLogin();
                                }}
                                className="inline-flex items-center gap-1.5 py-1 text-xs font-bold text-orange-400 transition-colors hover:text-orange-300"
                            >
                                <FiLock className="shrink-0 text-xs" />
                                <span>Login for price</span>
                            </button>
                        )}
                    </div>

                    {href && (
                        <div
                            aria-hidden="true"
                            className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-orange-500 px-3.5 text-xs font-black uppercase tracking-wider text-orange-500 transition-all duration-300 group-hover/card:bg-orange-500 group-hover/card:text-white"
                        >
                            <span>Explore</span>
                            <FiArrowRight className="text-[11px] transition-transform duration-300 group-hover/card:translate-x-1" />
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}

export default memo(CategoryTyreCard);
