"use client";

import { useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { CarouselArrows, CarouselDots, CustomImage, Modal, ShareButtons } from "@/components/ui";
import { useCartLine } from "@/hooks/useCartLine";
import { useImageCarousel } from "@/hooks/useImageCarousel";
import { useProductFamily } from "@/hooks/useProductFamily";
import { tyreHref } from "@/lib/catalog.utils";
import { extractProductImages } from "@/lib/image";
import { selectIsApproved, useAuthStore } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import { useUiStore } from "@/store/uiStore";
import StockBadge from "./StockBadge";
import { CartActions, FitmentBadge, PriceStrip } from "./StockRow";

// One size of a tyre, laid out like the product card: hero images, name with size, price and cart actions.
export default function SizeDetailModal({ product, size, images = [], description, isApproved, tradePrice, onClose }) {
    const openLogin = useUiStore((s) => s.openLogin);
    const cart = useCartLine(product, size, tradePrice);

    const title = `${product.name} ${size.size}`;
    const href = tyreHref(product, size);
    const photos = size.images?.length ? size.images : images.length ? images : [product.image].filter(Boolean);
    const carousel = useImageCarousel(photos);

    // The cart drawer and login sit under the modal, so close the popup first.
    const orderNow = () => {
        onClose();
        cart.orderNow();
    };
    const login = () => {
        onClose();
        openLogin();
    };

    return (
        <Modal
            open
            onClose={onClose}
            label={title}
            className="max-w-[480px] w-full overflow-hidden max-sm:pt-4 rounded-2xl sm:rounded-3xl border border-orange-500/30 bg-gradient-to-b from-[#1A1E27]/95 to-[#0B0F19]/95 p-0 backdrop-blur-xl shadow-2xl"
        >
            {/* Hero images on a transparent stage with a soft orange glow */}
            <div className="group relative mx-4 mt-4 sm:mx-5 sm:mt-5 flex h-60 sm:h-72 items-center justify-center select-none">
                <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 sm:h-56 sm:w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/15 blur-3xl" />
                {carousel.current && (
                    <CustomImage
                        src={carousel.current}
                        alt={`${title} - photo ${carousel.index + 1}`}
                        fill
                        priority
                        sizes="480px"
                        imageClassName="object-contain p-2 drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-105"
                    />
                )}
                {carousel.hasMany && (
                    <>
                        <CarouselArrows
                            onPrev={carousel.prev}
                            onNext={carousel.next}
                            size="sm"
                            inset={0}
                            className="transition-opacity md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100"
                        />
                        <CarouselDots count={carousel.count} active={carousel.index} onSelect={carousel.setIndex} className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-10" />
                    </>
                )}
            </div>

            <div className="space-y-4 p-4 pt-5 sm:p-5 sm:pt-6">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em]">
                        <HiSparkles className="shrink-0 text-orange-500 drop-shadow-[0_0_8px_rgba(255,105,0,0.8)]" />
                        <span className="truncate text-orange-500">{product.brand?.name}</span>
                        <span aria-hidden="true" className="h-3 w-px shrink-0 bg-white/25" />
                        <span className="truncate text-zinc-300">{product.category?.name || "Tyre"}</span>
                    </div>
                    {href && (
                        <ShareButtons path={href} title={title} text={`${title} – Trade stock & wholesale pricing on Torque Block`} size="sm" menu />
                    )}
                </div>

                <div className="space-y-2">
                    <h2 className="text-2xl sm:text-[1.7rem] font-black leading-tight tracking-tight text-white">
                        {product.name} <span className="text-orange-500">{size.size}</span>
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <FitmentBadge position={size.position} />
                        <StockBadge size={size} badgeSize="md" />
                    </div>
                    {description && <p className="line-clamp-2 text-xs sm:text-sm leading-relaxed text-zinc-400">{description}</p>}
                </div>

                <PriceStrip size={size} tradePrice={tradePrice} isApproved={isApproved} onLoginClick={login} />

                <CartActions cart={cart} label={title} onOrder={orderNow} />

                {href && (
                    <Link
                        href={href}
                        className="flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-3.5 text-xs font-bold text-orange-500 transition-colors"
                    >
                        Open size page <FiArrowRight />
                    </Link>
                )}
            </div>
        </Modal>
    );
}

export function SearchSizeModal({ product, size, onClose }) {
    const isApproved = useAuthStore(selectIsApproved);
    const tradePrices = useCatalogStore((s) => s.tradePrices);
    const family = useProductFamily(product.identifier);
    const images = useMemo(() => extractProductImages(product, family), [product, family]);

    return createPortal(
        <SizeDetailModal
            product={product}
            size={size}
            images={images}
            description={family?.hero?.subtitle || family?.description || ""}
            isApproved={isApproved}
            tradePrice={tradePrices?.[size.id]}
            onClose={onClose}
        />,
        document.body
    );
}
