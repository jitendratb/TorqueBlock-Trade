"use client";

import clsx from "clsx";
import { FiAlertCircle, FiCheck, FiInfo, FiTrash2, FiX } from "react-icons/fi";
import { useUiStore } from "@/store/uiStore";
import CustomImage from "./CustomImage";

const STYLES = {
    success: { Icon: FiCheck, cls: "bg-green-600" },
    error: { Icon: FiAlertCircle, cls: "bg-red-600" },
    info: { Icon: FiInfo, cls: "bg-orange-500" },
    removed: { Icon: FiTrash2, cls: "bg-red-600" },
};

// The single toast used across the app: a small white glass pill. Cart messages also pass the cart line,
// which adds the tyre photo and name. It sits at the top, clear of the cart buttons and the bottom bar.
export default function Toast() {
    const toast = useUiStore((s) => s.toast);
    const dismiss = useUiStore((s) => s.dismissToast);
    if (!toast) return null;

    const { type, text, line } = toast;
    const { Icon, cls } = STYLES[type] || STYLES.info;
    const name = line && [line.productName, line.size].filter(Boolean).join(" ");

    return (
        <div
            key={toast.id}
            className="pointer-events-none fixed inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-[80] flex justify-center sm:left-auto sm:right-4 sm:top-[7.25rem]"
        >
            <div
                role="status"
                className="animate-toast pointer-events-auto flex max-w-full items-center gap-2.5 rounded-2xl border border-white/30 bg-white/10 p-2 text-white-950 shadow-xl shadow-black/30 backdrop-blur-xl sm:max-w-[320px]"
            >
                {line && (
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white">
                        <CustomImage src={line.image} alt="" fill sizes="36px" imageClassName="object-cover" />
                    </div>
                )}
                <span aria-hidden="true" className={clsx("flex shrink-0 items-center justify-center rounded-full text-white", line ? "relative -mb-0.5 -ml-5 h-4 w-4 self-end ring-2 ring-white" : "h-6 w-6", cls)}>
                    <Icon size={line ? 9 : 13} strokeWidth={3} />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                    <p className="text-[13px] font-bold">{text}</p>
                    {name && <p className="mt-0.5 truncate text-[11px] font-semibold text-zinc-900">{name}</p>}
                </div>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-white/50"
                >
                    <FiX size={15} />
                </button>
            </div>
        </div>
    );
}
