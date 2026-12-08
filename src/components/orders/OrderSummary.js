import clsx from "clsx";
import { formatINR, formatPercent } from "@/lib/format";

const Row = ({ label, value, valueClass = "text-base text-white" }) => (
    <div className="flex items-center justify-between gap-3">
        <dt className="text-xs font-black uppercase tracking-widest text-zinc-400">{label}</dt>
        <dd className={clsx("shrink-0 font-black tracking-tight", valueClass)}>{value}</dd>
    </div>
);

export default function OrderSummary({ totals, gstRate, children }) {
    return (
        <div className="space-y-2 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3.5">
            <dl className="space-y-2">
                <Row label="Subtotal" value={formatINR(totals.subtotal)} />
                {totals.discount > 0 && (
                    <>
                        <Row label="Offer Discount" value={`-${formatINR(totals.discount)}`} valueClass="text-sm text-emerald-400" />
                        <div className="border-t border-white/5 pt-2">
                            <Row label="Total" value={formatINR(totals.total)} />
                        </div>
                    </>
                )}
            </dl>
            <p className="text-[11px] text-zinc-400">
                Includes GST @ {formatPercent(gstRate)}: {formatINR(totals.gst)} (taxable {formatINR(totals.taxable)})
            </p>
            {children}
        </div>
    );
}
