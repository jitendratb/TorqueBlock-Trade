import { BsSpeedometer2 } from "react-icons/bs";
import HeroSearch from "./HeroSearch";
import BrandChips from "./BrandChips";

export default function SearchHero({ backdrop, searchIndex = [], brands = [] }) {
    const brandExamples = brands.map((b) => (typeof b === "string" ? b : b?.name)).filter(Boolean);

    return (
        <section aria-label="Search trade stock" className="relative z-30 bg-[#0B0F19] pt-28 pb-6 sm:pt-32 md:pt-36 md:pb-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {backdrop && (
                    <picture>
                        <source media="(min-aspect-ratio: 1/1)" srcSet={backdrop.desktop.srcSet} sizes="100vw" />
                        <source media="(max-aspect-ratio: 1/1)" srcSet={backdrop.mobile.srcSet} sizes="100vw" />
                        <img
                            src={backdrop.mobile.src}
                            alt=""
                            fetchPriority="high"
                            decoding="async"
                            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl"
                        />
                    </picture>
                )}
                <span className="absolute inset-0 bg-gradient-to-b from-black/60 via-[#0B0F19]/55 to-[#0B0F19]" />
                <span className="absolute left-1/2 top-1/4 h-48 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-orange-500/15 blur-3xl" />
            </div>

            <div className="relative mx-auto w-full max-w-3xl px-4 text-center text-white sm:px-6">
                <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400 sm:text-xs">
                    <BsSpeedometer2 aria-hidden="true" className="text-sm text-orange-500" />
                    Live Stock Search
                </p>
                <h1 className="mt-2 text-2xl font-black uppercase leading-tight tracking-tight sm:text-3xl md:text-4xl">
                    Search Trade <span className="text-orange-500">Tyres</span>
                </h1>
                <p className="mt-1.5 text-xs font-medium text-zinc-300 sm:text-sm">
                    Search by size, brand or bike, with live stock and trade pricing.
                </p>

                <div className="mt-6 text-left">
                    <HeroSearch searchIndex={searchIndex} examples={brandExamples} />
                </div>
                <div className="mt-3">
                    <BrandChips brands={brands} />
                </div>
            </div>
        </section>
    );
}
