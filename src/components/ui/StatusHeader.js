import clsx from "clsx";

// Icon, uppercase title and short description, centred. Used by status screens (login gate, registration states).
export default function StatusHeader({ icon, title, children, className }) {
    return (
        <div className={clsx("space-y-2 text-center", className)}>
            {icon}
            <h2 className="text-xl font-black uppercase tracking-wide text-white sm:text-2xl">{title}</h2>
            {children && <p className="mx-auto max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">{children}</p>}
        </div>
    );
}
