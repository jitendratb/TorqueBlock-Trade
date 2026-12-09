"use client";

import clsx from "clsx";
import { GoShieldCheck, GoShield, GoShieldX } from "react-icons/go";

export const STOCK_BADGES = {
    in: { label: "In Stock", Icon: GoShieldCheck, className: "text-emerald-400", glow: "drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]" },
    limited: { label: "Limited Stock", Icon: GoShield, className: "text-amber-400", glow: "drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]" },
    out: { label: "Out of Stock", Icon: GoShieldX, className: "text-rose-400", glow: "drop-shadow-[0_0_6px_rgba(251,113,133,0.5)]" },
};

export function getAvailabilityLevel(size) {
    if (!size) return "out";
    if (size.availability === "out_of_stock") return "out";
    if (size.availability === "backorder" || (size.stock != null && size.stock <= 5)) return "limited";
    return "in";
}

const BADGE_SIZES = {
    sm: "gap-1.5 text-[11px]",
    md: "gap-2 text-xs sm:text-sm",
};


export default function StockBadge({ size = null, availability = null, badgeSize = "sm", className = "" }) {
    const level = availability || getAvailabilityLevel(size);
    const badge = STOCK_BADGES[level] || STOCK_BADGES.out;
    const left = level === "limited" && size?.availability !== "backorder" && size?.stock > 0 && size.stock <= 5 ? size.stock : null;
    const { Icon } = badge;

    return (
        <span
            className={clsx(
                "inline-flex shrink-0 items-center whitespace-nowrap font-bold tracking-wide",
                BADGE_SIZES[badgeSize] || BADGE_SIZES.sm,
                badge.className,
                className
            )}
        >
            <Icon aria-hidden="true" className={clsx("shrink-0 text-[1.15em]", badge.glow)} />
            {left ? `Only ${left} left` : badge.label}
        </span>
    );
}
