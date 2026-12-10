"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiAlertCircle, FiArrowLeft, FiCheck, FiEdit2, FiMapPin, FiPlus } from "react-icons/fi";
import { BranchForm, DetailsForm } from "@/components/account";
import { Button, Modal } from "@/components/ui";
import { formatAddress } from "@/lib/formHelpers";

const LINK_BUTTON =
    "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-orange-500 transition-colors hover:bg-orange-500/10";

const optionAddress = (option) => (option.ready ? formatAddress(option.billing) : "");

function CodeTag({ code }) {
    if (!code) return null;
    return (
        <span className="shrink-0 rounded border border-white/10 bg-white/[0.04] px-1 py-px text-[9px] font-semibold text-zinc-300">
            {code}
        </span>
    );
}

// Head office details are the user's own; branches are managed by the account owner.
const canEdit = (option, canManageBranches) => !option.branch || canManageBranches;

// One address in the picker: select it (when complete) or edit it in place.
function AddressOption({ option, selected, editable, onSelect, onEdit }) {
    const address = optionAddress(option);

    return (
        <li
            className={clsx(
                "flex items-start gap-2.5 rounded-xl border p-3 transition-colors",
                selected ? "border-orange-500 bg-orange-500/[0.08]" : "border-white/10 bg-white/[0.03]",
                option.ready && !selected && "hover:border-orange-500/50"
            )}
        >
            <button
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!option.ready}
                onClick={() => onSelect(option.id)}
                className="flex min-w-0 flex-1 items-start gap-2.5 text-left disabled:cursor-not-allowed"
            >
                <span
                    aria-hidden="true"
                    className={clsx(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                        selected ? "border-orange-500 bg-orange-500 text-white" : "border-white/30"
                    )}
                >
                    {selected && <FiCheck className="text-[10px]" />}
                </span>
                <span className="block min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-[13px] font-bold text-white">{option.label}</span>
                        <CodeTag code={option.code} />
                    </span>
                    {option.ready ? (
                        <>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold text-zinc-300">{option.billing.businessName}</span>
                            <span className="block text-[11px] leading-relaxed text-zinc-400">{address}</span>
                        </>
                    ) : (
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-rose-500">
                            <FiAlertCircle aria-hidden="true" className="shrink-0" />
                            {editable ? "Address incomplete" : "Address incomplete. Ask the account owner to add it."}
                        </span>
                    )}
                </span>
            </button>
            {editable && (
                <button type="button" onClick={() => onEdit(option)} className={LINK_BUTTON}>
                    {option.ready ? <FiEdit2 aria-hidden="true" className="text-[10px]" /> : <FiPlus aria-hidden="true" className="text-xs" />}
                    {option.ready ? "Edit" : "Add"}
                </button>
            )}
        </li>
    );
}

const EDIT_TITLES = { head: "Edit head office", branch: "Edit branch", new: "Add a branch" };

// Choose, edit or add an address without leaving checkout.
function AddressPicker({ open, options, selectedId, onSelect, canManageBranches, onClose }) {
    const [editing, setEditing] = useState(null); // null | { mode: "head" | "branch" | "new", branch? }
    const close = () => {
        setEditing(null);
        onClose();
    };
    const back = () => setEditing(null);

    return (
        <Modal
            open={open}
            onClose={close}
            label={editing ? EDIT_TITLES[editing.mode] : "Choose delivery address"}
            className="w-full max-w-[460px] rounded-2xl border border-white/10 bg-[#1A1E27]/95 p-4 backdrop-blur-xl sm:p-5"
        >
            <div className="flex items-center gap-2 pr-10">
                {editing && (
                    <Button variant="secondary" size="sm" iconOnly onClick={back} aria-label="Back to addresses" icon={<FiArrowLeft size={14} />} />
                )}
                <h2 className="text-sm font-black uppercase tracking-[0.14em] text-white">
                    {editing ? EDIT_TITLES[editing.mode] : "Bill & deliver to"}
                </h2>
            </div>

            {editing ? (
                <div className="mt-4">
                    {editing.mode === "head" && <DetailsForm onDone={back} />}
                    {editing.mode === "branch" && <BranchForm branch={editing.branch} onDone={back} />}
                    {editing.mode === "new" && <BranchForm onDone={back} />}
                </div>
            ) : (
                <>
                    <p className="mt-1 text-xs text-zinc-400">Choose the head office or a branch for this order.</p>
                    <ul role="radiogroup" aria-label="Delivery addresses" className="mt-4 space-y-2">
                        {options.map((option) => (
                            <AddressOption
                                key={option.id}
                                option={option}
                                selected={option.id === selectedId}
                                editable={canEdit(option, canManageBranches)}
                                onSelect={(id) => {
                                    onSelect(id);
                                    close();
                                }}
                                onEdit={(o) => setEditing(o.branch ? { mode: "branch", branch: o.branch } : { mode: "head" })}
                            />
                        ))}
                    </ul>
                    {canManageBranches && (
                        <button
                            type="button"
                            onClick={() => setEditing({ mode: "new" })}
                            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 py-2.5 text-xs font-bold text-orange-500 transition-colors hover:border-orange-500/50 hover:bg-orange-500/[0.06]"
                        >
                            <FiPlus aria-hidden="true" />
                            Add a branch address
                        </button>
                    )}
                </>
            )}
        </Modal>
    );
}

// Compact billing / delivery address strip in checkout. "View" opens the picker (choose, edit or add).
export default function DeliveryAddress({ options = [], selectedId, onSelect, canManageBranches = false, className }) {
    const [picking, setPicking] = useState(false);
    const selected = options.find((o) => o.id === selectedId) || options[0];
    if (!selected) return null;

    const address = optionAddress(selected);

    return (
        <>
            <section
                aria-label="Billing and delivery address"
                className={clsx(
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2",
                    selected.ready ? "border-white/10 bg-white/[0.04]" : "border-rose-500/30 bg-rose-500/[0.06]",
                    className
                )}
            >
                <span
                    aria-hidden="true"
                    className={clsx(
                        "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs",
                        selected.ready ? "bg-orange-500/15 text-orange-500" : "bg-rose-500/15 text-rose-500"
                    )}
                >
                    <FiMapPin />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                    <p className="flex min-w-0 items-center gap-1.5 text-[11px]">
                        <span className="shrink-0 text-zinc-500">Deliver to</span>
                        <span className="truncate font-bold text-white">{selected.label}</span>
                        <CodeTag code={selected.code} />
                    </p>
                    <p className={clsx("mt-0.5 truncate text-[11px]", selected.ready ? "text-zinc-400" : "text-rose-500")} title={address}>
                        {selected.ready ? address : "Address incomplete. Tap View to add it."}
                    </p>
                </div>
                <button type="button" onClick={() => setPicking(true)} aria-haspopup="dialog" className={LINK_BUTTON}>
                    View
                </button>
            </section>

            <AddressPicker
                open={picking}
                options={options}
                selectedId={selected.id}
                onSelect={onSelect}
                canManageBranches={canManageBranches}
                onClose={() => setPicking(false)}
            />
        </>
    );
}
