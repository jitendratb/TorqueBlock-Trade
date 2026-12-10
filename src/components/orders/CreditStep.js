"use client";

import { FiCreditCard, FiLock } from "react-icons/fi";
import { Button } from "@/components/ui";
import { formatINR } from "@/lib/format";
import DeliveryAddress from "./DeliveryAddress";
import OrderSummary from "./OrderSummary";

export default function CreditStep({
    address,
    billingReady,
    totals,
    gstRate,
    creditUsable,
    account,
    sending,
    onPay,
    onBack,
    onClose,
}) {
    return (
        <>
            <div className="custom-scroll min-h-0 flex-1 overflow-y-auto p-4">
                <div className="space-y-3 rounded-xl border border-orange-500/70 bg-orange-500/10 p-3 text-[11px]">
                    <div className="flex items-center gap-3">
                        <FiCreditCard aria-hidden="true" className="shrink-0 text-lg text-orange-500" />
                        <div className="min-w-0">
                            <h3 className="flex flex-wrap items-center gap-x-2 text-xs font-bold text-white">
                                Pay on Credit
                                <span className="text-[10px] font-bold text-amber-400">Net {account.creditDays} Days</span>
                            </h3>
                            <p className="mt-0.5 text-zinc-400">
                                {formatINR(account.availableCredit || 0)} available of {formatINR(account.creditLimit || 0)}
                            </p>
                        </div>
                    </div>
                    {creditUsable ? (
                        <DeliveryAddress {...address} />
                    ) : (
                        <p className="text-rose-400">Available credit is less than the order total. Pay online or settle pending invoices.</p>
                    )}
                </div>
            </div>

            <footer className="shrink-0 space-y-3 border-t border-white/[0.06] p-4">
                <OrderSummary totals={totals} gstRate={gstRate} />
                <Button
                    size="lg"
                    uppercase={false}
                    full
                    icon={<FiCreditCard />}
                    loading={sending}
                    loadingText="Confirming Credit Order…"
                    disabled={!creditUsable || !billingReady}
                    onClick={onPay}
                >
                    Pay {formatINR(totals.total)} on Credit
                </Button>
                <div className="flex items-center justify-between gap-3">
                    <Button variant="text" size="xs" onClick={onBack} disabled={sending}>
                        Back to Cart
                    </Button>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                        <FiLock aria-hidden="true" /> Verified Business Credit
                    </span>
                </div>
            </footer>
        </>
    );
}
