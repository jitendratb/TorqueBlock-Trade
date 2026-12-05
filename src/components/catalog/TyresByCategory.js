"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle, FiDisc, FiLayers, FiShield, FiTruck, FiZap } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { MdTwoWheeler } from "react-icons/md";
import { Breadcrumbs, EmptyState, ErrorState, HorizontalScroller } from "@/components/ui";
import { stockHref } from "@/lib/catalog.utils";
import { selectIsApproved, useAuthStore } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import CategoryTyreCard from "./CategoryTyreCard";

const CATEGORY_COLORS = ["#f97316", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#eab308"];

const TRADE_ASSURANCE_CARDS = [
    {
        Icon: FiShield,
        title: "100% Genuine Guarantee",
        description: "Direct official supply with verified manufacturing batch dates and full brand warranty.",
    },
    {
        Icon: FiTruck,
        title: "Pan-India Trade Dispatch",
        description: "Reliable hub-to-dealer dispatch from Bengaluru and Delhi hubs with insured transit.",
    },
    {
        Icon: FiCheckCircle,
        title: "GST Tax Invoice & ITC",
        description: "Official GST billing with 18% Input Tax Credit eligibility for registered trade businesses.",
    },
    {
        Icon: FiLayers,
        title: "All Major Global Brands",
        description: "Complete wholesale range of Pirelli, Michelin, Metzeler, Eurogrip, Vredestein, CEAT & more.",
    },
];

const APPLICATION_MATRIX = [
    {
        category: "Super Sport",
        intent: "Aggressive Street & Fast Canyons",
        tech: "Dual-Compound Silica, 0° Steel Belt, Rapid Warmup",
        models: "Metzeler Sportec M9 RR, Vredestein Centauro NS+",
    },
    {
        category: "Sport Touring",
        intent: "Long Distance & All-Weather",
        tech: "Water Evacuation Channels, High Mileage Compound",
        models: "Michelin Road 6, Metzeler Roadtec 02, Pirelli Angel GT II",
    },
    {
        category: "Dual Sport",
        intent: "On / Off-Road 70/30 & 50/50",
        tech: "Interlocking Tread Blocks, High Silica Wet Traction",
        models: "Metzeler Tourance Next 2, Pirelli Scorpion Trail III",
    },
    {
        category: "Racing Slicks",
        intent: "Circuit, Track Days & Superbike",
        tech: "SC Soft Compounds, WSBK Carcass, Semi-Slicks",
        models: "Pirelli Diablo Supercorsa V4, Michelin Power Cup 2",
    },
];

function categoryAccent(name = "") {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length];
}

function buildCategorySections(products = [], categories = []) {
    const groups = new Map();

    for (const category of categories) {
        if (!category?.id && !category?.name) continue;
        const key = String(category.id || category.name);
        groups.set(key, {
            key,
            id: category.id || key,
            name: category.name,
            slug: category.slug || category.name.toLowerCase().replace(/\s+/g, "-"),
            products: [],
        });
    }

    for (const product of products) {
        const cat = product.category;
        const key = cat ? String(cat.id || cat.name) : "other";
        if (!groups.has(key)) {
            groups.set(key, {
                key,
                id: cat?.id || "other",
                name: cat?.name || "Other Tyres",
                slug: cat?.slug || "other",
                products: [],
            });
        }
        groups.get(key).products.push(product);
    }

    return [...groups.values()].filter((section) => section.products.length > 0);
}

export default function TyresByCategory({ stock }) {
    const isApproved = useAuthStore(selectIsApproved);
    const tradePrices = useCatalogStore((s) => s.tradePrices);
    const loadTradePrices = useCatalogStore((s) => s.loadTradePrices);

    useEffect(() => {
        if (isApproved) loadTradePrices();
    }, [isApproved, loadTradePrices]);

    const sections = useMemo(
        () => buildCategorySections(stock?.products || [], stock?.categories || []),
        [stock?.products, stock?.categories]
    );

    if (stock?.unavailable) {
        return (
            <div className="space-y-4">
                <Breadcrumbs variant="subtle" items={[{ label: "Home", href: "/" }, { label: "Tyres" }]} />
                <ErrorState
                    title="Tyres Catalogue Temporarily Unavailable"
                    message="We couldn't reach the stock inventory service. Please refresh in a minute."
                    onRetry={() => window.location.reload()}
                    retryText="Refresh Catalogue"
                />
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-6">
            <div className="space-y-4">
                <Breadcrumbs
                    variant="subtle"
                    items={[
                        { label: "Home", href: "/" },
                        { label: "Tyres" },
                    ]}
                />

                {/* Hero banner matching www.torqueblock.com/tyres */}
                <div className="relative flex w-full min-h-48 items-center justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/10 px-6 py-6 md:h-64 md:py-0 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                    <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-orange-500/20 blur-[80px]" />
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-blue-500/10 blur-[80px]" />

                    <div className="relative z-10 max-w-2xl">
                        <div className="mb-4 flex items-center gap-3">
                            <span className="flex items-center gap-1.5 rounded-sm border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium uppercase text-zinc-300 backdrop-blur-sm">
                                <HiSparkles aria-hidden="true" className="text-orange-400" />
                                Exclusive Collection
                            </span>
                        </div>

                        <h1 className="bg-gradient-to-r from-white via-white to-orange-400 bg-clip-text text-2xl md:text-4xl font-black uppercase leading-none tracking-tighter text-transparent drop-shadow-md">
                            Motorcycle Tyres
                        </h1>

                        <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-zinc-300">
                            Engineered for precision and safety. Discover live trade stock organised by riding category.
                        </p>
                    </div>

                    <div aria-hidden="true" className="relative z-10 mr-4 hidden items-center gap-5 md:flex">
                        <div className="flex translate-y-4 flex-col gap-5">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
                                <FiLayers className="text-xl text-zinc-300" />
                            </div>
                            <div className="flex h-14 w-14 -translate-x-6 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
                                <FiShield className="text-xl text-zinc-300" />
                            </div>
                        </div>
                        <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-orange-500/30 bg-gradient-to-br from-orange-500/20 to-orange-500/5 backdrop-blur-2xl shadow-[0_0_40px_rgba(249,115,22,0.2)]">
                            <MdTwoWheeler className="text-5xl text-orange-400 drop-shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Category-wise sections matching www.torqueblock.com/tyres */}
            {sections.length > 0 ? (
                <div className="space-y-10">
                    {sections.map((section) => {
                        const color = categoryAccent(section.name);
                        const totalSizes = section.products.reduce((sum, p) => sum + (p.sizes?.length || 0), 0);

                        return (
                            <section
                                key={section.key}
                                id={`category-${section.slug}`}
                                aria-label={`${section.name} Tyres`}
                                className="group/section relative w-full space-y-6 transition-all duration-700"
                            >
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 rounded-[100px] opacity-0 blur-3xl transition-opacity duration-1000 group-hover/section:opacity-[0.03]"
                                    style={{ backgroundColor: color }}
                                />

                                <div className="relative z-10 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-3 lg:border-b lg:border-white/10 lg:pb-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                                style={{
                                                    background: `linear-gradient(to bottom right, ${color}33, ${color}1A)`,
                                                    boxShadow: `0 0 0 1px ${color}4D, 0 0 14px ${color}26`,
                                                }}
                                            >
                                                <FiLayers size={18} style={{ color }} />
                                            </div>
                                            <div>
                                                <h2 className="bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-xs md:text-sm font-black uppercase tracking-[0.2em] text-transparent">
                                                    {section.name}
                                                </h2>
                                                <p className="mt-0.5 text-[10px] md:text-xs font-semibold tracking-wide text-zinc-400">
                                                    Explore {section.name} tyres · {section.products.length} {section.products.length === 1 ? "model" : "models"} · {totalSizes} {totalSizes === 1 ? "size" : "sizes"}
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href={stockHref({ category: section.name })}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 transition-colors hover:text-orange-300"
                                        >
                                            <span>View All</span>
                                            <FiArrowRight aria-hidden="true" />
                                        </Link>
                                    </div>

                                    <HorizontalScroller
                                        label={`${section.name} tyres`}
                                        step={0.75}
                                        trackClassName="gap-4 py-2"
                                    >
                                        {section.products.map((product) => (
                                            <CategoryTyreCard
                                                key={product.id}
                                                product={product}
                                                isApproved={isApproved}
                                                tradePrices={tradePrices}
                                                className="w-[270px] sm:w-[290px] md:w-[300px] shrink-0"
                                            />
                                        ))}
                                    </HorizontalScroller>
                                </div>
                            </section>
                        );
                    })}

                    <section className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.06] p-4 md:p-6 backdrop-blur-xl shadow-2xl">
                        <div className="max-w-3xl space-y-2.5">
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-400">
                                India&apos;s Official Performance Tyre Trade Hub
                            </span>
                            <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight text-white">
                                Why Source Motorcycle Tyres from Torque Block Trade?
                            </h2>
                            <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                                Built for dealers, workshops, and service centres across India — direct manufacturer sourcing, live wholesale inventory, fresh batch codes, and GST-compliant invoicing.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {TRADE_ASSURANCE_CARDS.map(({ Icon, title, description }) => (
                                <div key={title} className="space-y-2 rounded-2xl border border-white/5 bg-white/[0.07] p-4">
                                    <div className="flex items-center gap-2">
                                        <Icon className="shrink-0 text-xl text-orange-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wide text-white">{title}</h3>
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-zinc-400">{description}</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4 border-t border-white/10 pt-4">
                            <div className="flex items-center gap-2">
                                <FiZap className="shrink-0 text-base text-orange-500" />
                                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                                    Tyre Compound &amp; Riding Application Matrix
                                </h3>
                            </div>

                            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
                                <table className="w-full min-w-[600px] border-collapse text-left text-xs text-zinc-300">
                                    <thead>
                                        <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase tracking-wider text-orange-400">
                                            <th className="px-4 py-3">Category</th>
                                            <th className="px-4 py-3">Riding Intent</th>
                                            <th className="px-4 py-3">Key Technologies</th>
                                            <th className="px-4 py-3">Featured Models</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {APPLICATION_MATRIX.map((row) => (
                                            <tr key={row.category}>
                                                <td className="px-4 py-3 font-bold uppercase text-white">{row.category}</td>
                                                <td className="px-4 py-3">{row.intent}</td>
                                                <td className="px-4 py-3">{row.tech}</td>
                                                <td className="px-4 py-3 font-semibold text-orange-400">{row.models}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                </div>
            ) : (
                <EmptyState
                    icon={<FiDisc />}
                    title="No Tyres Available"
                    description="No tyres are currently listed in the trade catalogue."
                    actionText="Go to Search"
                    href="/search"
                />
            )}
        </div>
    );
}
