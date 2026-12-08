import clsx from "clsx";

const SIZES = {
    sm: {
        bar: "gap-1 bg-black/60 px-1.5 py-0.5 backdrop-blur-sm",
        button: "",
        active: "w-3 bg-orange-500",
        idle: "w-1.5 bg-white/50 group-hover/dot:bg-white",
    },
    // Full-screen gallery: a taller tap area around each dot.
    lg: {
        bar: "border border-white/10 bg-black/50 px-2 backdrop-blur-md",
        button: "flex h-6 items-center px-[3px]",
        active: "w-5 bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]",
        idle: "w-1.5 bg-white/40 group-hover/dot:bg-white/70",
    },
};

// Image position dots for carousels; the active dot stretches into a pill.
export default function CarouselDots({ count, active, onSelect, size = "sm", className }) {
    if (count < 2) return null;
    const styles = SIZES[size] || SIZES.sm;

    return (
        <div className={clsx("flex items-center rounded-full", styles.bar, className)}>
            {Array.from({ length: count }, (_, idx) => (
                <button
                    key={idx}
                    type="button"
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onSelect(idx);
                    }}
                    aria-label={`Go to image ${idx + 1}`}
                    aria-current={idx === active || undefined}
                    className={clsx("group/dot cursor-pointer", styles.button)}
                >
                    <span className={clsx("block h-1.5 rounded-full transition-all duration-300", idx === active ? styles.active : styles.idle)} />
                </button>
            ))}
        </div>
    );
}
