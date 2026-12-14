"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui";
import { useUiStore } from "@/store/uiStore";
import { loginNotice } from "./loginNotice";
import LoginSuccess from "./LoginSuccess";
import OtpForm from "./OtpForm";
import RegisterPrompt from "./RegisterPrompt";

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
        const { tone, message, path } = loginNotice(profile);
        notify(tone, message);
        if (path) router.push(path);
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
                    <RegisterPrompt onClick={close} className="text-zinc-200" />
                </>
            )}
        </Modal>
    );
}
