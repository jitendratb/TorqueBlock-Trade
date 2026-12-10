import clsx from "clsx";

// Orange section title with a rule, used by the side menu and the cart drawer. `trailing` sits after the rule.
export default function SectionLabel({ children, trailing, className }) {
    return (
        <p className={clsx("mb-3 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] text-orange-500", className)}>
            {children}
            <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
            {trailing}
        </p>
    );
}
