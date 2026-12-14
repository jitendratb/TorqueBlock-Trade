"use client";

import { useAuthStore } from "@/store/authStore";
import { useIsMounted } from "./useIsMounted";

// "loading" until hydrated and the profile arrives, "guest" when logged out, "error" if the profile failed, else "ready".
export function useProfileStatus() {
    const isMounted = useIsMounted();
    const token = useAuthStore((s) => s.token);
    const profile = useAuthStore((s) => s.profile);
    const status = useAuthStore((s) => s.status);

    if (!isMounted) return "loading";
    if (!token) return "guest";
    if (!profile) return status === "error" ? "error" : "loading";
    return "ready";
}

export default useProfileStatus;
