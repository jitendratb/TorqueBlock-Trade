"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";

// Opens `path`, or the login modal instead when the page needs a signed-in trader.
export function useAuthNavigate() {
    const router = useRouter();
    const token = useAuthStore((s) => s.token);
    const openLogin = useUiStore((s) => s.openLogin);

    return useCallback(
        (path, { requireAuth = true } = {}) => (requireAuth && !token ? openLogin() : router.push(path)),
        [router, token, openLogin]
    );
}

export default useAuthNavigate;
