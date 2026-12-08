"use client";

import clsx from "clsx";
import { Notice, PanelHeader, Stat } from "@/components/ui";
import { formatINR } from "@/lib/format";
import { useAccountStore, selectCreditApproved } from "@/store/accountStore";

const STATUS_NOTICE = {
    pending: "Your credit request is with our team. Pay on Credit unlocks once it is approved.",
    suspended: "Your credit line is suspended. Pay online for now, or contact Torque Block to restore it.",
    revoked: "Credit is no longer available on this account. Please contact Torque Block for details.",
};

export default function CreditPanel() {
    const account = useAccountStore((s) => s.account);
    const approved = useAccountStore(selectCreditApproved);
    const limit = account?.creditLimit || 0;
    const used = account?.outstandingAmount || 0;
    const usedPercent = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <PanelHeader title="Business Credit" description="Pay on Credit terms granted and approved by admin." />

                {approved ? (
                    <>
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:grid-cols-3 [&>*:first-child]:col-span-2 sm:[&>*:first-child]:col-span-1">
                            <Stat
                                label="Credit status"
                                value="Approved"
                                tone="text-emerald-400"
                                hint={`Terms: Net ${account.creditDays} days`}
                            />
                            <Stat
                                label="Available credit"
                                value={formatINR(account.availableCredit || 0)}
                                tone="text-emerald-400"
                                hint={`Limit: ${formatINR(account.creditLimit || 0)}`}
                            />
                            <Stat
                                label="Outstanding"
                                value={formatINR(account.outstandingAmount || 0)}
                                tone="text-amber-400"
                                hint="Unpaid credit invoices"
                            />
                        </div>

                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:rounded-2xl sm:p-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs">
                                <span className="font-semibold text-zinc-300">Credit used</span>
                                <span className="text-zinc-400">
                                    <span className="font-bold text-white">{formatINR(used)}</span> of {formatINR(limit)}
                                </span>
                            </div>
                            <div role="progressbar" aria-label="Credit used" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100} className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                                <div className={clsx("h-full rounded-full", usedPercent >= 90 ? "bg-red-500" : "bg-orange-500")} style={{ width: `${usedPercent}%` }} />
                            </div>
                        </div>

                        {!account.canOrderOnCredit && (
                            <Notice tone="amber">
                                Add a branch to your business account to start ordering on credit.
                            </Notice>
                        )}
                    </>
                ) : (
                    <Notice tone="amber">
                        {STATUS_NOTICE[account?.creditStatus] ||
                            "Pay on Credit is an admin-granted feature. Please contact the Torque Block team to apply for credit terms."}
                    </Notice>
                )}
            </div>
        </div>
    );
}
