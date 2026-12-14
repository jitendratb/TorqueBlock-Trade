import Link from "next/link";
import clsx from "clsx";

// "New to Trade? Register here" footer under the login form.
export default function RegisterPrompt({ onClick, className }) {
    return (
        <p className={clsx("mt-5 border-t border-white/10 pt-4 text-center text-xs text-zinc-400", className)}>
            New to Trade?{" "}
            <Link href="/register" onClick={onClick} className="font-bold text-amber-400 transition-colors hover:text-amber-300">
                Register here
            </Link>
        </p>
    );
}
