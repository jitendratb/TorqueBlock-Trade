import { BsCheckCircleFill } from "react-icons/bs";
import { FiLock } from "react-icons/fi";
import { Button } from "@/components/ui";
import { formatINR } from "@/lib/format";

function PriceNote({ icon, children }) {
    return (
        <div className="mt-1.5 flex items-center gap-1.5 border-t border-white/10 pt-1.5">
            {icon}
            <p className="text-[10px] font-medium tracking-wide text-zinc-400 sm:text-[11px]">{children}</p>
        </div>
    );
}

// Price range card on the tyre page: trade price range, "price on request", or a login prompt.
export default function PriceRange({ range, isApproved, onLogin }) {
    return (
        <div className="group relative overflow-hidden rounded-2xl border border-orange-500/30 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-orange-500/[0.05] p-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-xl transition-all duration-500 hover:border-orange-500/50 sm:p-4">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-500/15 blur-3xl transition-colors duration-700 group-hover:bg-orange-500/25" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-amber-400/10 blur-2xl" />
            <div className="relative">
                <p className="mb-1 text-[10px] font-black uppercase tracking-[0.25em] text-orange-500 drop-shadow-sm">Price Range</p>

                {!isApproved ? (
                    <div className="space-y-1 pt-0.5">
                        <Button
                            variant="link"
                            size="xl"
                            uppercase={false}
                            onClick={onLogin}
                            icon={<FiLock className="text-orange-500" />}
                            className="py-0.5 font-black tracking-tight"
                        >
                            Login for Trade Price
                        </Button>
                        <PriceNote>Exclusive trade wholesale pricing for registered dealers</PriceNote>
                    </div>
                ) : range ? (
                    <>
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <span className="text-2xl font-black tracking-tighter text-white drop-shadow-md sm:text-3xl">{formatINR(range.min)}</span>
                            {range.min !== range.max && (
                                <>
                                    <span className="mx-0.5 text-lg font-bold text-zinc-500 drop-shadow-sm">-</span>
                                    <span className="text-xl font-black tracking-tighter text-zinc-300 drop-shadow-md sm:text-2xl">{formatINR(range.max)}</span>
                                </>
                            )}
                        </div>
                        <PriceNote icon={<BsCheckCircleFill aria-hidden="true" className="shrink-0 text-xs text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)] sm:text-sm" />}>
                            Inclusive of all taxes • Varies by size
                        </PriceNote>
                    </>
                ) : (
                    <div className="space-y-1 pt-0.5">
                        <p className="text-xl font-black tracking-tight text-white sm:text-2xl">Price on Request</p>
                        <PriceNote>Select a size below or contact our trade desk for bulk rates</PriceNote>
                    </div>
                )}
            </div>
        </div>
    );
}
