import clsx from "clsx";

const SIZES = {
    sm: "-right-2.5 -top-1.5 h-4 min-w-4 text-[9px] font-black",
    md: "-right-2 -top-2 h-5 min-w-5 text-[10px] font-bold",
};

// Orange count bubble pinned to the corner of an icon or button (cart count).
export default function CountDot({ count = 0, max = 99, size = "md", className }) {
    if (count <= 0) return null;
    return (
        <span
            aria-hidden="true"
            className={clsx(
                "absolute flex items-center justify-center rounded-full bg-orange-500 px-1 leading-none text-white tabular-nums",
                SIZES[size],
                className
            )}
        >
            {count > max ? `${max}+` : count}
        </span>
    );
}
