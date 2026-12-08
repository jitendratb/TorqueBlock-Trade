import { IoShieldCheckmarkOutline } from "react-icons/io5";

export default function LoginSuccess() {
    return (
        <div role="status" className="flex flex-col items-center justify-center space-y-4 py-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <IoShieldCheckmarkOutline aria-hidden="true" className="text-3xl" />
            </div>
            <div className="space-y-1">
                <h2 className="text-base font-black uppercase tracking-wider text-white">Login Successful</h2>
                <p className="max-w-[240px] text-xs font-medium text-zinc-200">
                    Welcome back to TorqueBlock. Redirecting you to your account...
                </p>
            </div>
        </div>
    );
}
