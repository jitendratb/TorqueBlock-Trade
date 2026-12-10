import clsx from "clsx";
import { whatsappLink } from "@/lib/format";

// Building blocks shared by every policy page, so the pages only hold their text.

export function PolicyPage({ children }) {
    return <div className="space-y-8 text-sm leading-relaxed text-zinc-300 sm:text-base">{children}</div>;
}

export function PolicyIntro({ children }) {
    return <div className="space-y-4 text-zinc-300">{children}</div>;
}

export function PolicySection({ title, children }) {
    return (
        <section className="space-y-3 border-t border-white/5 pt-4">
            <h3 className="text-base font-black uppercase tracking-wide text-white sm:text-lg">{title}</h3>
            {children}
        </section>
    );
}

export function PolicyList({ compact = false, children }) {
    return <ul className={clsx("pl-1 text-zinc-300", compact ? "space-y-2" : "space-y-2.5")}>{children}</ul>;
}

export function PolicyItem({ children }) {
    return (
        <li className="flex items-start gap-2.5">
            <span aria-hidden="true" className="shrink-0 font-bold text-orange-500">•</span>
            <span>{children}</span>
        </li>
    );
}

// Trade desk contact shown at the end of every policy (production numbers).
const TRADE_DESK = {
    whatsapp: "916366625625",
    phone: "+916366625625",
    phoneDisplay: "+91 6366 625 625",
    email: "ops@torqueblock.com",
};
const LINK = "text-orange-500 hover:underline";

export function PolicyContact({ whatsappNote, children }) {
    return (
        <PolicyList compact>
            <PolicyItem>
                <strong>WhatsApp Trade Desk:</strong>{" "}
                <a href={whatsappLink(TRADE_DESK.whatsapp)} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {TRADE_DESK.phoneDisplay}
                </a>
                {whatsappNote && ` (${whatsappNote})`}
            </PolicyItem>
            <PolicyItem>
                <strong>Phone Support:</strong>{" "}
                <a href={`tel:${TRADE_DESK.phone}`} className={LINK}>{TRADE_DESK.phoneDisplay}</a>
            </PolicyItem>
            <PolicyItem>
                <strong>Email Support:</strong>{" "}
                <a href={`mailto:${TRADE_DESK.email}`} className={LINK}>{TRADE_DESK.email}</a>
            </PolicyItem>
            {children}
        </PolicyList>
    );
}
