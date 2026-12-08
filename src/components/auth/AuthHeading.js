export default function AuthHeading({ children }) {
    return (
        <div className="mb-5 border-b border-white/[0.06] pb-4 pr-10">
            <h2 className="text-sm font-black uppercase tracking-widest text-white">Authentication</h2>
            <p className="mt-1 text-[11px] font-medium tracking-wide text-zinc-300 sm:text-xs">{children}</p>
        </div>
    );
}
