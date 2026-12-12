"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { FiAlertCircle, FiArrowLeft, FiCheck, FiChevronUp, FiEdit2, FiMapPin, FiPlus } from "react-icons/fi";
import { BranchForm, DetailsForm } from "@/components/account";
import { Button, CloseButton } from "@/components/ui";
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

// One address in the list: select it (when complete) or edit it in place.
function AddressOption({ option, selected, editable, onSelect, onEdit }) {
    const address = optionAddress(option);

    return (
        <li
            role="presentation"
            className={clsx(
                "flex items-start gap-2 px-4 py-3 transition-colors",
                selected ? "bg-orange-500/[0.08]" : option.ready && "hover:bg-white/[0.04]"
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

function AddressSheet({ options, selectedId, onSelect, canManageBranches, onClose }) {
    const [editing, setEditing] = useState(null);
    const back = () => setEditing(null);
    const title = editing ? EDIT_TITLES[editing.mode] : "Deliver to";

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== "Escape") return;
            e.stopImmediatePropagation();
            onClose();
        };
        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [onClose]);

    return (
        <div className="absolute inset-0 z-20 flex flex-col justify-end overflow-hidden">
            <button
                type="button"
                tabIndex={-1}
                aria-label="Close addresses"
                onClick={onClose}
                className="absolute inset-0 cursor-default bg-black/60 transition-opacity duration-300 starting:opacity-0"
            />
            <div
                role="dialog"
                aria-label={title}
                className={clsx(
                    "relative flex max-h-full min-h-[320px] flex-col border-t border-white/15 bg-[#1A1E27] shadow-[0_-16px_40px_rgba(0,0,0,0.5)] transition-[height,translate] duration-300 ease-out starting:translate-y-full motion-reduce:transition-none",
                    editing ? "h-full" : "h-1/2 rounded-t-2xl"
                )}
            >
                <header className="flex shrink-0 items-center gap-2.5 border-b border-white/10 px-4 py-3">
                    {editing && (
                        <Button variant="secondary" size="sm" iconOnly onClick={back} aria-label="Back to addresses" icon={<FiArrowLeft size={14} />} />
                    )}
                    <h3 className="min-w-0 flex-1 truncate text-sm font-bold text-white">{title}</h3>
                    <CloseButton onClick={onClose} ariaLabel="Close addresses" />
                </header>

                <div key={editing?.mode || "list"} className="custom-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    {editing ? (
                        <div className="p-4">
                            {editing.mode === "head" && <DetailsForm onDone={back} compact />}
                            {editing.mode === "branch" && <BranchForm branch={editing.branch} onDone={back} compact />}
                            {editing.mode === "new" && <BranchForm onDone={back} compact />}
                        </div>
                    ) : (
                        <ul role="radiogroup" aria-label="Delivery addresses" className="divide-y divide-white/[0.06]">
                            {options.map((option) => (
                                <AddressOption
                                    key={option.id}
                                    option={option}
                                    selected={option.id === selectedId}
                                    editable={canEdit(option, canManageBranches)}
                                    onSelect={onSelect}
                                    onEdit={(o) => setEditing(o.branch ? { mode: "branch", branch: o.branch } : { mode: "head" })}
                                />
                            ))}
                        </ul>
                    )}
                </div>

                {!editing && canManageBranches && (
                    <button
                        type="button"
                        onClick={() => setEditing({ mode: "new" })}
                        className="flex w-full shrink-0 items-center justify-center gap-2 border-t border-white/10 px-4 py-3.5 text-xs font-bold text-orange-500 transition-colors hover:bg-orange-500/[0.06]"
                    >
                        <FiPlus aria-hidden="true" />
                        Add a branch address
                    </button>
                )}
            </div>
        </div>
    );
}

// Billing / delivery address above the order total. "View" raises the address sheet.
export default function DeliveryAddress({ options = [], selectedId, onSelect, canManageBranches = false, className }) {
    const [open, setOpen] = useState(false);
    const viewButton = useRef(null);
    const selected = options.find((o) => o.id === selectedId) || options[0];
    if (!selected) return null;

    const address = optionAddress(selected);
    const close = () => {
        setOpen(false);
        viewButton.current?.focus();
    };

    return (
        <div className={className}>
            <section
                aria-label="Billing and delivery address"
                className={clsx(
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2.5",
                    selected.ready ? "border-white/10 bg-white/[0.04]" : "border-rose-500/30 bg-rose-500/[0.06]"
                )}
            >
                <span
                    aria-hidden="true"
                    className={clsx(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm",
                        selected.ready ? "bg-orange-500/15 text-orange-500" : "bg-rose-500/15 text-rose-500"
                    )}
                >
                    <FiMapPin />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                    <p className="flex min-w-0 items-center gap-1.5 text-xs">
                        <span className="shrink-0 text-zinc-400">Deliver to</span>
                        <span className="truncate font-bold text-white">{selected.label}</span>
                        <CodeTag code={selected.code} />
                    </p>
                    <p className={clsx("mt-0.5 truncate text-[11px]", selected.ready ? "text-zinc-400" : "text-rose-500")} title={address}>
                        {selected.ready ? address : "Address incomplete. Tap View to add it."}
                    </p>
                </div>
                <button ref={viewButton} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className={LINK_BUTTON}>
                    View
                    <FiChevronUp aria-hidden="true" className="text-xs" />
                </button>
            </section>

            {open && (
                <AddressSheet
                    options={options}
                    selectedId={selected.id}
                    onSelect={(id) => {
                        onSelect(id);
                        close();
                    }}
                    canManageBranches={canManageBranches}
                    onClose={close}
                />
            )}
        </div>
    );
}
