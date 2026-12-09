import clsx from "clsx";

// Section title (optional icon + description) with an action on the right. Used by account panels and tyre page cards.
export default function PanelHeader({ title, description, action, icon, as: Heading = "h3", className }) {
    return (
        <div className={clsx("flex items-start justify-between gap-3 border-b border-white/10 pb-3", className)}>
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {icon}
                <div className="min-w-0">
                    <Heading className="text-xs font-bold uppercase leading-tight tracking-wider text-white sm:text-sm">{title}</Heading>
                    {description && <p className="mt-0.5 text-xs text-zinc-400">{description}</p>}
                </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
