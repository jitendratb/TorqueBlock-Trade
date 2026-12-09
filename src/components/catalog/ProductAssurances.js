import { PRODUCT_ASSURANCES } from "@/constants/trust";

// "Why buy from Torque Block" tiles on the tyre page.
export default function ProductAssurances() {
    return (
        <ul aria-label="Why buy from Torque Block" className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">
            {PRODUCT_ASSURANCES.map(({ Icon, title, text }) => (
                <li
                    key={title}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 shadow-sm backdrop-blur-sm transition-colors duration-300 hover:border-orange-500/40 hover:bg-white/[0.08] sm:p-3"
                >
                    <Icon aria-hidden="true" className="shrink-0 text-xl text-orange-500 sm:text-2xl" />
                    <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-xs font-bold leading-tight text-white">{title}</span>
                        <span className="text-[10px] leading-tight text-zinc-400">{text}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}
