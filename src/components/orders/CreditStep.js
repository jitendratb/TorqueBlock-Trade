"use client";

import Link from "next/link";
import { FiCreditCard, FiLock } from "react-icons/fi";
import { Button, Select } from "@/components/ui";
import { formatINR } from "@/lib/format";
import { formatAddress } from "@/lib/formHelpers";
import OrderSummary from "./OrderSummary";

function BranchPicker({ account, branchId, onBranch, lockedBranch }) {
    const branches = account.branches || [];
    if (lockedBranch) {
        return (
            <p className="text-zinc-400">
                Billed to your branch: <strong className="text-white">{lockedBranch.branchName} ({lockedBranch.branchCode})</strong>
            </p>
        );
    }
    if (branches.length < 2) return null;
    return (
        <div>
            <label htmlFor="checkout-branch" className="mb-1 block font-semibold text-zinc-300">
                Dispatch &amp; bill to branch
            </label>
            <Select
                id="checkout-branch"
                className="!py-2 !text-xs"
                value={branchId || ""}
                onChange={(e) => onBranch(e.target.value)}
                options={branches.map((b) => ({ value: b.id, label: `${b.branchName} (${b.branchCode})` }))}
            />
        </div>
    );
}

function CreditAddress({ billing, ready, onClose }) {
    return (
        <p className="break-words leading-relaxed text-zinc-400">
            {ready ? (
                <>
                    Bill &amp; deliver to: <strong className="text-white">{billing.businessName}</strong>, {formatAddress(billing)}{" "}
                </>
            ) : (
                <span className="text-rose-400">Add your business address to pay on credit. </span>
            )}
            <Link href="/account" onClick={onClose} className="font-bold text-orange-400 hover:text-orange-300">
                {ready ? "Change" : "Add address"}
            </Link>
        </p>
    );
}

export default function CreditStep({
    billing,
    billingReady,
    totals,
    gstRate,
    coupon,
    creditUsable,
    account,
    branchId,
    onBranch,
    lockedBranch,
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
                        <FiCreditCard aria-hidden="true" className="shrink-0 text-lg text-orange-400" />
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
                        <>
                            <BranchPicker account={account} branchId={branchId} onBranch={onBranch} lockedBranch={lockedBranch} />
                            <CreditAddress billing={billing} ready={billingReady} onClose={onClose} />
                        </>
                    ) : (
                        <p className="text-rose-400">Available credit is less than the order total. Pay online or settle pending invoices.</p>
                    )}
                </div>
            </div>

            <footer className="shrink-0 space-y-3 border-t border-white/[0.06] px-4 py-3">
                <OrderSummary totals={totals} gstRate={gstRate}>
                    {coupon && (
                        <p className="text-[11px] font-semibold text-amber-400">
                            Offer code {coupon.name} works with GoKwik payments only, not Pay on Credit.
                        </p>
                    )}
                </OrderSummary>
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
