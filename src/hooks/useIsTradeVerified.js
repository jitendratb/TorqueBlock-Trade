"use client";

import { useAccountStore } from "@/store/accountStore";
import { selectIsApproved, useAuthStore } from "@/store/authStore";

// An approved owner has the dealer role; an admin-activated business account counts too, since the role can be lost later.
export function useIsTradeVerified() {
    const isApproved = useAuthStore(selectIsApproved);
    const isActive = useAccountStore((s) => Boolean(s.account?.isActive));
    return isApproved || isActive;
}

export default useIsTradeVerified;
