"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { IoCheckmarkCircleOutline, IoChevronDown, IoTicketOutline } from "react-icons/io5";
import { Button, Input } from "@/components/ui";
import { formatINR } from "@/lib/format";
import { applyCoupon } from "@/services/CouponService";

export default function CouponSection({ coupon, savings, onCoupon }) {
    const panelId = useId();
    const errorId = useId();
    const [open, setOpen] = useState(Boolean(coupon));
    const [code, setCode] = useState(coupon?.name || "");
    const [error, setError] = useState("");
    const [applying, setApplying] = useState(false);

    const apply = async () => {
        const name = code.trim();
        if (!name || applying) return;
        setError("");
        setApplying(true);
        try {
            onCoupon(await applyCoupon(name));
        } catch (err) {
            setError(err.message || "Failed to apply coupon");
        } finally {
            setApplying(false);
        }
    };

    const removeCoupon = () => {
        onCoupon(null);
        setCode("");
        setError("");
    };

    return (
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.02]">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls={panelId}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
                <IoTicketOutline aria-hidden="true" className="shrink-0 text-lg text-orange-400" />
                <span className="flex-1 text-xs font-semibold text-white">Have an offer code?</span>
                <IoChevronDown
                    aria-hidden="true"
                    className={clsx("shrink-0 text-zinc-400 transition-transform duration-300", open && "rotate-180")}
                />
            </button>

            <div
                id={panelId}
                inert={!open}
                className={clsx("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
                <div className="overflow-hidden">
                    <div className="space-y-2 px-3.5 pb-3">
                        <div className="flex items-center gap-2">
                            <Input
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    setError("");
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !coupon) {
                                        e.preventDefault();
                                        apply();
                                    }
                                }}
                                aria-label="Offer code"
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? errorId : undefined}
                                placeholder="Enter offer code"
                                disabled={applying || Boolean(coupon)}
                                error={Boolean(error)}
                                className="min-w-0 flex-1 !rounded-lg !px-3 !py-2"
                            />
                            {coupon ? (
                                <Button variant="muted-danger" size="sm" uppercase={false} onClick={removeCoupon}>
                                    Remove
                                </Button>
                            ) : (
                                <Button size="sm" uppercase={false} onClick={apply} loading={applying} loadingText="Applying..." disabled={!code.trim()}>
                                    Apply
                                </Button>
                            )}
                        </div>

                        {error && <p id={errorId} role="alert" className="text-[11px] font-medium text-red-400">{error}</p>}

                        {coupon && (
                            <p role="status" className={clsx("flex items-center gap-1.5 text-[11px] font-bold", savings > 0 ? "text-emerald-400" : "text-orange-400")}>
                                {savings > 0 && <IoCheckmarkCircleOutline aria-hidden="true" className="shrink-0 text-base" />}
                                {savings > 0
                                    ? `Coupon applied! You save ${formatINR(savings)}`
                                    : "Coupon applied, but not applicable to your items."}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
