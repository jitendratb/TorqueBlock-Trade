"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiChevronUp, FiFileText, FiMaximize2, FiSliders } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { Breadcrumbs, Button, Card, CustomImage, PanelHeader, ShareButtons } from "@/components/ui";
import { useImageCarousel } from "@/hooks/useImageCarousel";
import { useProductFamily } from "@/hooks/useProductFamily";
import { buildProductParagraphs, tradePriceRange, tyreHref } from "@/lib/catalog.utils";
import { extractProductImages } from "@/lib/image";
import { selectIsApproved, useAuthStore } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import { useUiStore } from "@/store/uiStore";
import PhotoViewer from "./PhotoViewer";
import PriceRange, { SizePrice } from "./PriceRange";
import ProductAssurances from "./ProductAssurances";
import SizeDetailModal from "./SizeDetailModal";
import SizeSpecs from "./SizeSpecs";
import StockTable from "./StockTable";

export default function ProductDetail({ product, size = null }) {
    const isApproved = useAuthStore(selectIsApproved);
    const tradePrices = useCatalogStore((s) => s.tradePrices);
    const loadTradePrices = useCatalogStore((s) => s.loadTradePrices);
    const openLogin = useUiStore((s) => s.openLogin);

    const familyData = useProductFamily(product?.identifier);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [isPhotoOpen, setIsPhotoOpen] = useState(false);
    // Size opened in the size popup (product page only).
    const [selectedSize, setSelectedSize] = useState(null);

    useEffect(() => {
        if (isApproved) loadTradePrices();
    }, [isApproved, loadTradePrices]);

    const allImages = useMemo(
        () => extractProductImages(product, familyData),
        [product, familyData]
    );

    const { index: safeActiveIdx, current: currentImage, setIndex: setActiveIdx } = useImageCarousel(allImages);

    const modelHref = tyreHref(product);
    const path = tyreHref(product, size);
    const title = size ? `${product.name} ${size.size}` : product.name;

    const priceRange = useMemo(() => {
        const prices = (product.sizes || [])
            .map((s) => tradePrices?.[s.id] ?? s.tradePrice ?? s.price ?? s.mrp)
            .filter((p) => typeof p === "number" && p > 0);

        if (prices.length > 0) {
            return {
                min: Math.min(...prices),
                max: Math.max(...prices),
            };
        }
        if (familyData?.startingPrice && familyData?.endingPrice) {
            return {
                min: familyData.startingPrice,
                max: familyData.endingPrice,
            };
        }
        return null;
    }, [product.sizes, tradePrices, familyData]);

    const otherSizes = useMemo(() => {
        if (!size || !modelHref) return null;
        const others = (product.sizes || []).filter((s) => s.id !== size.id);
        return others.length ? { href: modelHref, count: others.length, range: tradePriceRange(others, tradePrices) } : null;
    }, [size, modelHref, product.sizes, tradePrices]);

    const headlineParts = useMemo(() => {
        const fullName = product.name || "";
        const brandName = product.brand?.name || "";
        if (brandName && fullName.toLowerCase().startsWith(brandName.toLowerCase())) {
            const model = fullName.slice(brandName.length).trim();
            return { brand: brandName, model: model || fullName };
        }
        return { brand: brandName, model: fullName };
    }, [product.name, product.brand]);

    const featurePills = useMemo(() => {
        if (Array.isArray(familyData?.hero?.highlights) && familyData.hero.highlights.length > 0) {
            return familyData.hero.highlights;
        }
        const categoryName = product.category?.name?.toLowerCase() || "";
        if (categoryName.includes("dual") || categoryName.includes("scrambler") || product.name?.toLowerCase().includes("trailhound")) {
            return [
                "80% road and 20% off-road performance",
                "Designed for scramblers and heritage motorcycles",
                "Radial and X-ply construction options",
            ];
        }
        if (categoryName.includes("sport") || categoryName.includes("racing") || categoryName.includes("track")) {
            return [
                "High Performance Super Sport Radial",
                "Racing-Inspired Design",
                "Dual Compound Technology (Rear)",
            ];
        }
        return [
            "100% Genuine Direct Supply from Brand",
            "High-speed tread stability & wet road braking",
            "Official GST Tax Invoice & 18% ITC Eligible",
        ];
    }, [familyData, product.category, product.name]);

    const paragraphs = useMemo(
        () => buildProductParagraphs(product, familyData),
        [product, familyData]
    );

    const heroDescription = useMemo(() => {
        return (
            familyData?.hero?.subtitle ||
            familyData?.description ||
            product.description ||
            paragraphs[0] ||
            "Race-inspired grip, razor-sharp handling, and exceptional high-speed stability for riders who demand premium supersport performance on every road."
        );
    }, [familyData, product.description, paragraphs]);

    const sizesToDisplay = size ? [size] : (product.sizes || []);

    const scrollToSizes = () => {
        const el = document.getElementById("available-sizes");
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <div className="space-y-3.5 sm:space-y-4 max-w-7xl mx-auto">
            <div className="space-y-1.5 sm:space-y-2">
                <div className="py-1 min-h-[32px] flex items-center">
                    <Breadcrumbs
                        variant="subtle"
                        className="min-w-0 flex-1"
                        items={
                            size
                                ? [
                                      { label: "Home", href: "/" },
                                      { label: "Tyres", href: "/tyres" },
                                      ...(modelHref ? [{ label: product.name, href: modelHref }] : []),
                                      { label: modelHref ? size.size : `${product.name} (${size.size})` },
                                  ]
                                : [
                                      { label: "Home", href: "/" },
                                      { label: "Tyres", href: "/tyres" },
                                      { label: product.name },
                                  ]
                        }
                    />
                </div>

                <section className="w-full relative">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:gap-8 items-start">
                        <div className="flex flex-col gap-2.5 sm:gap-3">
                            <div className="relative w-full rounded-2xl overflow-hidden h-[300px] min-[400px]:h-[340px] sm:h-[380px] md:h-[400px] lg:h-[420px] xl:h-[440px] flex items-center justify-center">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-label="View Tyre full screen"
                                    onClick={() => allImages.length && setIsPhotoOpen(true)}
                                    onKeyDown={(e) => {
                                        if (allImages.length && (e.key === "Enter" || e.key === " ")) setIsPhotoOpen(true);
                                    }}
                                    className="group relative w-full cursor-zoom-in touch-pan-y overflow-hidden h-full flex items-center justify-center select-none"
                                >
                                    <CustomImage
                                        src={currentImage}
                                        alt={`${product.name} - image ${safeActiveIdx + 1}`}
                                        fill
                                        priority
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        imageClassName="transition-opacity duration-300 opacity-100 object-contain transition-transform duration-500 group-hover:scale-105"
                                    />

                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-2.5 bottom-2.5 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/10 bg-white/20 text-white/80 backdrop-blur-xl transition-colors group-hover:border-orange-500/40 group-hover:text-orange-500"
                                    >
                                        <FiMaximize2 className="text-xs sm:text-sm" />
                                    </span>
                                </div>
                            </div>

                            {allImages.length > 1 && (
                                <div className="relative">
                                    <div
                                        role="tablist"
                                        aria-label="Product images"
                                        className="relative flex gap-2 sm:gap-2.5 overflow-x-auto pb-0.5 px-0.5"
                                    >
                                        {allImages.map((img, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                role="tab"
                                                aria-selected={idx === safeActiveIdx}
                                                onClick={() => setActiveIdx(idx)}
                                                aria-label={`View photo ${idx + 1}`}
                                                className={`relative cursor-pointer h-12 w-12 sm:h-14 sm:w-14 lg:h-[54px] lg:w-[54px] shrink-0 overflow-hidden rounded-xl border transition-all duration-300 bg-transparent ${idx === safeActiveIdx
                                                    ? "border-orange-500 shadow-[0_0_12px_rgba(255,105,0,0.35)] opacity-100"
                                                    : "border-transparent opacity-60 hover:opacity-100 hover:border-white/20"
                                                    }`}
                                            >
                                                <CustomImage
                                                    src={img}
                                                    alt={`Thumbnail ${idx + 1}`}
                                                    fill
                                                    sizes="64px"
                                                    imageClassName="transition-opacity duration-300 object-contain p-0.5 transition-transform duration-300 hover:scale-105"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-2.5 sm:gap-3">
                            <div className="flex items-center justify-between gap-3 pt-0.5">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="flex shrink-0 items-center gap-1.5">
                                        <HiSparkles className="text-orange-500 drop-shadow-[0_0_8px_rgba(255,105,0,0.8)] text-xs shrink-0" />
                                        <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.25em] text-orange-500">{product.brand?.name}</span>
                                    </span>
                                    <span className="h-3 w-px shrink-0 bg-white/25" aria-hidden="true" />
                                    <span className="truncate text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">{product.category?.name || "SUPER SPORT"}</span>
                                </div>
                                <div className="shrink-0">
                                    <ShareButtons path={path} title={title} text={`${title} – Trade stock & wholesale pricing on Torque Block`} size="sm" menu />
                                </div>
                            </div>

                            <div>
                                <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] xl:text-[2.5rem] font-black leading-[1.12] tracking-tight text-white">
                                    <span className="sr-only"> {title} Motorcycle Tyre </span>
                                    <span aria-hidden="true">
                                        <span className="drop-shadow-lg">
                                            <span className="text-white">{headlineParts ? headlineParts.brand : product.name}</span>{" "}
                                            <span className="text-orange-500">{headlineParts ? headlineParts.model : ""}</span>
                                            {size && <span className="text-white"> {size.size}</span>}
                                        </span>
                                    </span>
                                </h1>
                            </div>

                            {featurePills.length > 0 && (
                                <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 px-0.5 pr-6 [mask-image:linear-gradient(to_right,black_85%,transparent)]">
                                    {featurePills.map((pill, idx) => (
                                        <div
                                            key={idx}
                                            className="shrink-0 flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-white/[0.04] backdrop-blur-sm px-2.5 sm:px-3 py-1 shadow-sm"
                                        >
                                            <HiSparkles className="text-orange-500 text-xs shrink-0" />
                                            <span className="text-[10px] sm:text-[11px] font-semibold text-orange-500 whitespace-nowrap">
                                                {pill}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <p className="text-xs sm:text-[13px] md:text-sm leading-relaxed text-zinc-400 line-clamp-2 md:line-clamp-3">
                                {heroDescription}
                            </p>

                            {size ? (
                                <SizePrice
                                    product={product}
                                    size={size}
                                    tradePrice={tradePrices?.[size.id]}
                                    isApproved={isApproved}
                                    onLogin={openLogin}
                                    otherSizes={otherSizes}
                                />
                            ) : (
                                <PriceRange range={priceRange} isApproved={isApproved} onLogin={openLogin} />
                            )}

                            {!size && (
                                <Button
                                    variant="gradient"
                                    size="lg"
                                    full
                                    onClick={scrollToSizes}
                                    rightIcon={
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                                            <FiChevronDown className="text-xs" />
                                        </span>
                                    }
                                >
                                    View All {product.sizes?.length || 1} Sizes
                                </Button>
                            )}

                            <ProductAssurances />
                        </div>
                    </div>
                </section>
            </div>

            {(paragraphs[0] || familyData?.description || product?.description) && (
                <Card variant="section" glow className="space-y-3.5">
                    <div className="relative flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-500 shrink-0 shadow-sm">
                                <FiFileText size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-[0.12em] sm:tracking-[0.18em] text-white leading-tight">
                                    DESCRIPTION
                                </h3>
                                <p className="text-[11px] text-zinc-400 leading-tight mt-0.5">
                                    Tyre Details & Overview
                                </p>
                            </div>
                        </div>

                        {(paragraphs.length > 1 || (familyData?.description && familyData.description.length > 200) || (paragraphs[0] && paragraphs[0].length > 200)) && (
                            <Button
                                variant="link"
                                size="sm"
                                uppercase={false}
                                className="shrink-0 whitespace-nowrap"
                                onClick={() => setIsDescriptionExpanded((prev) => !prev)}
                                aria-expanded={isDescriptionExpanded}
                                rightIcon={isDescriptionExpanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
                            >
                                {isDescriptionExpanded ? "Show Less" : "Read More"}
                            </Button>
                        )}
                    </div>

                    <div className="relative text-xs sm:text-sm text-zinc-300 leading-relaxed space-y-2">
                        {isDescriptionExpanded ? (
                            <div className="max-h-[360px] overflow-y-auto custom-scroll pr-1.5 space-y-2">
                                {paragraphs.length > 0 ? (
                                    paragraphs.map((para, idx) => (
                                        <p key={idx} className="text-zinc-300">
                                            {para}
                                        </p>
                                    ))
                                ) : (
                                    <p className="text-zinc-300">
                                        {familyData?.description || product?.description || ""}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="text-zinc-300 font-normal leading-relaxed line-clamp-3 sm:line-clamp-4">
                                {paragraphs[0] || familyData?.description || product?.description || ""}
                            </p>
                        )}
                    </div>
                </Card>
            )}

            <div id="available-sizes" className="scroll-mt-28 space-y-6 pt-2">
                {size && (
                    <Card variant="section" glow className="space-y-3">
                        <PanelHeader
                            title="Selected Tyre Specifications"
                            icon={<FiSliders aria-hidden="true" className="shrink-0 text-sm text-orange-500" />}
                            className="relative items-center pb-2"
                            action={
                                <span className="whitespace-nowrap rounded-lg border border-orange-500/40 bg-orange-500/10 px-2 py-1 text-[11px] font-black text-orange-500 sm:px-2.5 sm:text-xs">
                                    {size.size}
                                </span>
                            }
                        />

                        <SizeSpecs product={product} size={size} familyData={familyData} className="relative lg:grid-cols-4" />
                    </Card>
                )}

                <Card variant="section" glow className="space-y-3">
                    <PanelHeader
                        as="h2"
                        title={`Available Tyre Sizes (${sizesToDisplay.length})`}
                        className="relative items-center pb-2"
                        action={
                            size &&
                            product.sizes?.length > 1 && (
                                <Link href={modelHref} className="whitespace-nowrap text-xs font-bold text-orange-500 transition-colors">
                                    View all {product.sizes.length} sizes →
                                </Link>
                            )
                        }
                    />

                    <StockTable product={product} sizes={sizesToDisplay} isApproved={isApproved} tradePrices={tradePrices} onSelectSize={size ? undefined : setSelectedSize} className="relative" />
                </Card>
            </div>

            {selectedSize && (
                <SizeDetailModal
                    product={product}
                    size={selectedSize}
                    images={allImages}
                    description={heroDescription}
                    isApproved={isApproved}
                    tradePrice={tradePrices?.[selectedSize.id]}
                    onClose={() => setSelectedSize(null)}
                />
            )}

            {isPhotoOpen && (
                <PhotoViewer
                    images={allImages}
                    index={safeActiveIdx}
                    onSelect={setActiveIdx}
                    onClose={() => setIsPhotoOpen(false)}
                    name={product.name}
                />
            )}
        </div>
    );
}
