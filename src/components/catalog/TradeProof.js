import clsx from "clsx";
import { FaStar } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { TRADE_PROOF } from "@/constants/trust";

const formatCount = (count) => count.toLocaleString("en-IN");

const GLASS = "relative isolate overflow-hidden border border-white/15 bg-white/10 backdrop-blur-xl";

function ProofCount({ className }) {
    return <span className={clsx("font-black leading-none tracking-tight text-white", className)}>{TRADE_PROOF.dealers}</span>;
}

function ProofHeadline({ countClassName, className }) {
    return (
        <p className="flex min-w-0 items-baseline gap-1 whitespace-nowrap sm:gap-2">
            <span className={clsx("font-bold uppercase", className)}>{TRADE_PROOF.headlineLead}</span>
            <ProofCount className={countClassName} />
            <span className={clsx("font-bold uppercase", className)}>{TRADE_PROOF.headlineTail}</span>
        </p>
    );
}

function Stars({ className }) {
    return (
        <span aria-hidden="true" className={clsx("items-center gap-0.5 text-amber-400", className)}>
            {Array.from({ length: 5 }, (_, i) => (
                <FaStar key={i} />
            ))}
        </span>
    );
}

// Desktop glass card (bottom-right of the hero) — the trade version of the website's rating card.
export function TradeProofCard({ google, className }) {
    return (
        <div className={clsx(GLASS, "flex w-fit items-center gap-5 rounded-2xl px-5 py-4 shadow-2xl shadow-black/30", className)}>
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 block h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            <div className="leading-tight">
                <p className="flex items-baseline gap-1.5 whitespace-nowrap text-lg font-black uppercase tracking-tight text-white">
                    {TRADE_PROOF.headlineLead}
                    <ProofCount />
                </p>
                <p className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">
                    {TRADE_PROOF.headlineTail} {TRADE_PROOF.subline}
                </p>
            </div>
            {google && (
                <>
                    <span aria-hidden="true" className="h-11 w-px shrink-0 bg-white/20" />
                    <div className="flex items-center gap-3 whitespace-nowrap leading-tight">
                        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md shadow-black/20">
                            <FcGoogle />
                        </span>
                        <div>
                            <p className="flex items-center gap-2">
                                <span className="text-lg font-black tracking-tight text-white">
                                    {google.rating.toFixed(1)}
                                    <span className="text-xs font-semibold tracking-normal text-white/60">/5</span>
                                </span>
                                <Stars className="flex text-sm" />
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-white/75">{formatCount(google.count)} Google Reviews</p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

// Slim single-row version for phones/tablets; phones show the score only, with the count for screen readers.
export function TradeProofPill({ google, className }) {
    return (
        <div className={clsx(GLASS, "flex w-fit max-w-full items-center gap-2 rounded-full px-3 py-2 shadow-lg shadow-black/30 sm:gap-3 sm:px-4 sm:py-2.5", className)}>
            <ProofHeadline countClassName="text-sm sm:text-base" className="text-[10px] tracking-[0.04em] text-white/80 min-[360px]:tracking-[0.08em] sm:text-[11px]" />
            {google && (
                <>
                    <span aria-hidden="true" className="h-4 w-px shrink-0 bg-white/20" />
                    <p className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-white/75 sm:gap-1.5">
                        <FcGoogle aria-hidden="true" className="text-sm sm:text-lg" />
                        <span className="font-black text-white sm:text-sm">{google.rating.toFixed(1)}</span>
                        <FaStar aria-hidden="true" className="text-[10px] text-amber-400 sm:hidden" />
                        <Stars className="hidden text-xs sm:flex" />
                        <span className="sr-only sm:not-sr-only">{formatCount(google.count)} Google Reviews</span>
                    </p>
                </>
            )}
        </div>
    );
}
