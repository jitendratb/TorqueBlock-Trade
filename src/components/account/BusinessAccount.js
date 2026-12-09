"use client";

import { useEffect, useState } from "react";
import { FiBriefcase, FiCheckCircle, FiClock, FiCreditCard, FiMapPin, FiUsers } from "react-icons/fi";
import { Badge, Card, ErrorState, FilterTabs, SkeletonRows } from "@/components/ui";
import { useIsTradeVerified } from "@/hooks/useIsTradeVerified";
import { useAccountStore, selectIsOwner } from "@/store/accountStore";
import { useAuthStore, selectHasDetails } from "@/store/authStore";
import BranchesPanel from "./BranchesPanel";
import CreditPanel from "./CreditPanel";
import TeamPanel from "./TeamPanel";
import TradeProfilePanel from "./TradeProfilePanel";

const TABS = [
    { id: "profile", label: "Profile", Icon: FiBriefcase },
    { id: "credit", label: "Credit", Icon: FiCreditCard, needsCredit: true },
    { id: "team", label: "Team", Icon: FiUsers, ownerOnly: true },
    { id: "branches", label: "Branches", Icon: FiMapPin, needsAccount: true },
];

export default function BusinessAccount() {
    const profile = useAuthStore((s) => s.profile);
    const account = useAccountStore((s) => s.account);
    const accountStatus = useAccountStore((s) => s.accountStatus);
    const loadAccount = useAccountStore((s) => s.loadAccount);
    const isOwner = useAccountStore(selectIsOwner);
    const hasDetails = useAuthStore(selectHasDetails);
    const verified = useIsTradeVerified();
    const awaiting = hasDetails && !verified && accountStatus === "ready";
    const [tab, setTab] = useState("profile");

    useEffect(() => {
        loadAccount();
    }, [loadAccount]);

    const counts = { team: account?.salesmenCount, branches: account?.branches?.length };
    const tabs = TABS.filter((t) => {
        if (t.ownerOnly && !isOwner) return false;
        if (t.needsAccount && !account) return false;
        if (t.needsCredit && (!account || account.creditStatus === "none")) return false;
        return true;
    }).map((t) => ({ ...t, count: counts[t.id] }));
    const active = tabs.some((t) => t.id === tab) ? tab : "profile";
    const businessName = account?.businessName || profile?.address?.businessName || "Business Account";
    const gstin = account?.gstin || profile?.gstin || profile?.address?.gstin;
    const subtitle = [account?.businessType, gstin && `GSTIN ${gstin}`].filter(Boolean).join(" · ");

    return (
        <div className="space-y-4 sm:space-y-5">
            <header className="flex items-center gap-3 sm:gap-4">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-orange-500/30 bg-orange-500/15 text-xl font-black uppercase text-orange-400 sm:h-14 sm:w-14 sm:text-2xl">
                    {businessName.charAt(0)}
                </span>
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h1 className="min-w-0 break-words text-lg font-black leading-tight text-white sm:text-2xl">{businessName}</h1>
                        {verified ? (
                            <Badge tone="green" pill icon={<FiCheckCircle aria-hidden="true" />}>Verified</Badge>
                        ) : (
                            awaiting && <Badge tone="amber" pill icon={<FiClock aria-hidden="true" />}>Awaiting activation</Badge>
                        )}
                    </div>
                    {subtitle && <p className="mt-1 break-words text-xs text-zinc-400 sm:text-sm">{subtitle}</p>}
                </div>
            </header>

            {tabs.length > 1 && <FilterTabs tabs={tabs} activeTab={active} onChange={setTab} />}

            <Card variant="frosted" className="space-y-4 p-4 sm:p-6">
                {active === "profile" ? (
                    <TradeProfilePanel />
                ) : accountStatus === "loading" && !account ? (
                    <SkeletonRows count={3} />
                ) : accountStatus === "error" && !account ? (
                    <ErrorState
                        compact
                        title="Failed to Load Account Details"
                        message="Could not load your business account information."
                        onRetry={() => loadAccount({ force: true })}
                    />
                ) : active === "credit" ? (
                    <CreditPanel />
                ) : active === "team" ? (
                    <TeamPanel />
                ) : (
                    <BranchesPanel />
                )}
            </Card>
        </div>
    );
}
