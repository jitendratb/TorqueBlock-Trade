"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui";
import { useUiStore } from "@/store/uiStore";
import LoginSuccess from "./LoginSuccess";
import OtpForm from "./OtpForm";

const SUCCESS_MS = 2000;

export default function LoginModal() {
    const router = useRouter();
    const open = useUiStore((s) => s.loginOpen);
    const closeLogin = useUiStore((s) => s.closeLogin);
    const notify = useUiStore((s) => s.notify);
    const [loggedIn, setLoggedIn] = useState(false);

    const close = useCallback(() => {
        setLoggedIn(false);
        closeLogin();
    }, [closeLogin]);

    useEffect(() => {
        if (!loggedIn) return;
        const timer = setTimeout(close, SUCCESS_MS);
        return () => clearTimeout(timer);
    }, [loggedIn, close]);

    const handleSuccess = (profile) => {
        if (profile?.isApproved) return setLoggedIn(true);
        close();
        if (!profile) {
            return notify("error", "You're logged in, but we couldn't load your trade account. Please refresh in a moment.");
        }
        if (profile.address?.id) {
            return notify("info", "Logged in. Your trade account is awaiting activation by our team.");
        }
        notify("info", "Logged in. Complete your business details to start ordering.");
        router.push("/register");
    };

    return (
        <Modal
            open={open}
            onClose={close}
            label="Authentication"
            className="max-w-md rounded-xl bg-white/20 p-4 backdrop-blur-[100px]"
            backdropClassName="bg-white/5 backdrop-blur-sm"
        >
            {loggedIn ? (
                <LoginSuccess />
            ) : (
                <>
                    <OtpForm onSuccess={handleSuccess} onRegister={close} />
                    
                    <p className="mt-5 border-t border-white/10 pt-4 text-center text-xs text-zinc-200"> New to Trade?{" "}
                        <Link href="/register" onClick={close} className="font-bold text-amber-400 hover:text-amber-300 transition-colors">
                            Register here
                        </Link>
                    </p>
                </>
            )}
        </Modal>
    );
}
