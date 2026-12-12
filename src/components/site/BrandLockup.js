import Link from "next/link";
import clsx from "clsx";
import { Logo } from "@/components/ui";

// The one brand mark (logo | TRADE / BUSINESS PORTAL) used in the header,
// the menu drawer and the footer. Sizes live here only; the menu drawer uses
// the compact "sm" size.
const SIZES = {
    default: {
        logo: "w-[80px] min-[360px]:w-[90px] sm:w-[108px] lg:w-[125px]",
        rule: "h-5 sm:h-6 lg:h-7",
        title: "text-[13px] min-[360px]:text-sm sm:text-base lg:text-xl",
        tagline: "text-[6px] min-[360px]:text-[6.5px] sm:text-[7.5px] lg:text-[8.5px]",
    },
    // Menu drawer: smaller logo and text.
    sm: {
        logo: "w-[72px] sm:w-[84px]",
        rule: "h-5",
        title: "text-xs sm:text-[13px]",
        tagline: "text-[5.5px] sm:text-[6px]",
    },
};

export default function BrandLockup({ name, href = "/", priority = false, size = "default", className }) {
    const s = SIZES[size] || SIZES.default;
    const inner = (
        <>
            <Logo
                href={null}
                name={name}
                priority={priority}
                className={clsx(s.logo, "shrink-0")}
            />
            <span aria-hidden="true" className={clsx("block w-px shrink-0 bg-white/20", s.rule)} />
            <span className="flex shrink-0 flex-col">
                <span className={clsx(s.title, "font-black uppercase tracking-tight leading-none text-orange-500")}>
                    TRADE
                </span>
                <span className={clsx(s.tagline, "mt-0.5 whitespace-nowrap font-black uppercase leading-tight tracking-[0.14em] sm:tracking-[0.16em] text-zinc-300 transition-colors group-hover:text-white")}>
                    BUSINESS PORTAL
                </span>
            </span>
        </>
    );

    const classes = clsx("group inline-flex shrink-0 items-center select-none", size === "sm" ? "gap-2" : "gap-2 sm:gap-3", className);

    if (!href) return <span className={classes}>{inner}</span>;

    return (
        <Link href={href} className={classes} aria-label={`${name || "Torque Block"} Trade home`}>
            {inner}
        </Link>
    );
}
