"use client";

import { useEffect } from "react";
import { IoLockClosedOutline, IoShieldCheckmarkOutline } from "react-icons/io5";
import { useUiStore } from "@/store/uiStore";

export default function PaymentVerifying() {
    const verifying = useUiStore((s) => s.verifyingPayment);

    useEffect(() => {
        if (!verifying) return;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
        };
    }, [verifying]);

    if (!verifying) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-white/10 px-4 py-6 backdrop-blur-xl">
            <div
                role="status"
                className="flex w-full max-w-2xl flex-col items-center space-y-8 rounded-3xl border border-white/5 bg-white/10 px-4 py-16 text-center"
            >
                <div className="relative flex h-32 w-32 items-center justify-center">
                    <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-orange-500 to-amber-500 opacity-20 blur-xl" />
                    <div className="absolute inset-0 animate-[spin_20s_linear_infinite] rounded-full border-4 border-dashed border-orange-500/20" />
                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-r-amber-500 border-t-orange-500" />
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-zinc-950 text-orange-500">
                        <IoShieldCheckmarkOutline aria-hidden="true" className="h-10 w-10 animate-pulse" />
                    </div>
                </div>
                <div className="max-w-md space-y-3">
                    <h2 className="text-xl font-black uppercase tracking-widest text-white">Verifying Payment</h2>
                    <p className="text-xs font-semibold leading-relaxed text-zinc-300">
                        Please do not close this window, refresh the page, or click the back button. We are securely
                        validating your transaction with the payment gateway.
                    </p>
                </div>
                <p className="animate-pulse text-[10px] font-bold uppercase tracking-wider text-zinc-400">Securing transaction details...</p>
                <div className="flex w-full max-w-xs items-center justify-center gap-4 border-t border-white/5 pt-4 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    <span className="flex items-center gap-1.5">
                        <IoLockClosedOutline aria-hidden="true" className="text-xs text-orange-500" /> SSL Encrypted
                    </span>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-zinc-600" />
                    <span className="flex items-center gap-1.5">
                        <IoShieldCheckmarkOutline aria-hidden="true" className="text-xs text-emerald-500" /> Razorpay Secure
                    </span>
                </div>
            </div>
        </div>
    );
}
