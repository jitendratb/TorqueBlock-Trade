"use client";

import { useEffect, useState } from "react";
import { FiMapPin, FiPlus } from "react-icons/fi";
import { AsyncContent, Badge, Button, ConfirmInline, PanelHeader, RowActions } from "@/components/ui";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { formatDate, formatINR } from "@/lib/format";
import { formatAddress } from "@/lib/formHelpers";
import { removeBranch } from "@/services/AccountService";
import { useAccountStore, selectIsOwner } from "@/store/accountStore";
import { useUiStore } from "@/store/uiStore";
import BranchForm from "./BranchForm";

function BranchCard({ branch, canManage, onEdit }) {
    const refresh = useAccountStore((s) => s.refresh);
    const notify = useUiStore((s) => s.notify);
    const [confirming, setConfirming] = useState(false);
    const { run, busy: removing } = useAsyncAction();

    const remove = () =>
        run(() => removeBranch(branch.branchCode), {
            fallback: "Could not remove the branch.",
            onSuccess: async (res) => {
                notify("success", res?.message || `Branch ${branch.branchCode} removed.`);
                await refresh();
            },
            onError: (message) => {
                notify("error", message);
                setConfirming(false);
            },
        });

    const stats = branch.stats || {};

    return (
        <li className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm hover:bg-white/[0.07] transition-colors p-3.5 text-xs shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-black text-white">
                    <FiMapPin className="shrink-0 text-orange-500" /> <span className="break-words">{branch.branchName}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        {branch.branchCode}
                    </span>
                    {branch.isHeadOffice && <Badge tone="orange">Head office</Badge>}
                </p>
                {canManage && !confirming && (
                    <RowActions
                        editLabel={`Edit ${branch.branchName}`}
                        removeLabel={`Remove ${branch.branchName}`}
                        onEdit={onEdit}
                        onRemove={branch.isHeadOffice ? undefined : () => setConfirming(true)}
                    />
                )}
            </div>

            <p className="text-zinc-400">{formatAddress(branch.address) || "Address not added"}</p>
            {(branch.contactPerson || branch.phone || branch.email) && (
                <p className="break-words text-zinc-500">
                    {[branch.contactPerson, branch.phone, branch.email].filter(Boolean).join(" · ")}
                </p>
            )}
            {(branch.gstin || branch.manager) && (
                <p className="break-words text-zinc-500">
                    {[
                        branch.gstin && `GSTIN ${branch.gstin}`,
                        branch.manager && `Manager: ${branch.manager.name || branch.manager.phone}`,
                    ]
                        .filter(Boolean)
                        .join(" · ")}
                </p>
            )}
            <p className="border-t border-white/5 pt-2 text-[11px] text-zinc-400">
                {stats.totalOrders || 0} orders · {formatINR(stats.totalSpent || 0)}
                {stats.lastOrderedAt && ` · Last ${formatDate(stats.lastOrderedAt)}`}
            </p>

            {confirming && (
                <ConfirmInline
                    prompt={`Remove ${branch.branchCode}?`}
                    busy={removing}
                    onConfirm={remove}
                    onCancel={() => setConfirming(false)}
                />
            )}
        </li>
    );
}

export default function BranchesPanel() {
    const branches = useAccountStore((s) => s.branches);
    const branchesStatus = useAccountStore((s) => s.branchesStatus);
    const loadBranches = useAccountStore((s) => s.loadBranches);
    const isOwner = useAccountStore(selectIsOwner);
    const [editing, setEditing] = useState(null);

    useEffect(() => {
        loadBranches();
    }, [loadBranches]);

    return (
        <div className="space-y-4">
            <PanelHeader
                title={`Branches (${branches.length})`}
                description="Pick a branch at checkout to bill and dispatch to that location."
                action={
                    isOwner &&
                    !editing && (
                        <Button variant="soft" size="sm" icon={<FiPlus size={14} />} onClick={() => setEditing("new")}>
                            Add Branch
                        </Button>
                    )
                }
            />

            {editing === "new" && <BranchForm onDone={() => setEditing(null)} />}

            <AsyncContent
                status={branchesStatus}
                isEmpty={!branches.length}
                onRetry={() => loadBranches({ force: true })}
                errorTitle="Failed to Load Branches"
                errorMessage="Could not load your branches. Please check your connection."
                empty={{
                    icon: <FiMapPin />,
                    title: "No Branches Added",
                    description: "Add branches to allow ordering and billing directly to specific store locations.",
                    actionText: isOwner && !editing ? "Add Branch" : undefined,
                    onAction: () => setEditing("new"),
                }}
            >
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {branches.map((branch) =>
                        editing === branch.branchCode ? (
                            <li key={branch.id || branch.branchCode} className="sm:col-span-2">
                                <BranchForm branch={branch} onDone={() => setEditing(null)} />
                            </li>
                        ) : (
                            <BranchCard
                                key={branch.id || branch.branchCode}
                                branch={branch}
                                canManage={isOwner && !editing}
                                onEdit={() => setEditing(branch.branchCode)}
                            />
                        )
                    )}
                </ul>
            </AsyncContent>
        </div>
    );
}
