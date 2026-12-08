import clsx from "clsx";

// Read-only label/value rows. items: [label, value, stacked?][]
export default function DetailList({ items }) {
    return (
        <dl className="divide-y divide-white/5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm shadow-sm sm:rounded-2xl sm:px-5">
            {items.map(([label, value, stacked]) => (
                <div key={label} className={clsx("py-3", stacked ? "sm:flex sm:justify-between sm:gap-8" : "flex items-baseline justify-between gap-4 sm:gap-8")}>
                    <dt className="shrink-0 text-xs font-medium text-zinc-400 sm:text-[13px]">{label}</dt>
                    <dd className={clsx("min-w-0 break-words font-semibold", value ? "text-white" : "text-zinc-500", stacked ? "mt-1 leading-relaxed sm:mt-0 sm:text-right" : "text-right")}>
                        {value || "Not added"}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
