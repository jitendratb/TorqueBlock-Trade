"use client";

import { create } from "zustand";

let toastTimer;

// Global UI state: which overlay is open and the current toast.
export const useUiStore = create((set) => ({
    loginOpen: false,
    orderListOpen: false,
    menuOpen: false,
    verifyingPayment: false,
    autoPayToken: null,
    toast: null,

    // A custom order link opens the cart, which starts the online payment once the account has loaded.
    startAutoPay: (autoPayToken) => set({ autoPayToken, orderListOpen: true, menuOpen: false }),
    endAutoPay: () => set({ autoPayToken: null }),
    openLogin: () => set({ loginOpen: true, menuOpen: false }),
    closeLogin: () => set({ loginOpen: false }),
    // Opening the cart also clears an "Added to cart" toast, which would cover it.
    setOrderListOpen: (orderListOpen) => set((s) => ({ orderListOpen, menuOpen: false, toast: s.toast?.line ? null : s.toast })),
    setMenuOpen: (menuOpen) => set({ menuOpen }),
    setVerifyingPayment: (verifyingPayment) => set({ verifyingPayment }),

    // Shows one toast at a time for 5 seconds. Cart messages pass the cart line to show the tyre.
    notify: (type, text, line = null) => {
        clearTimeout(toastTimer);
        set({ toast: { type, text, line, id: Date.now() } });
        toastTimer = setTimeout(() => set({ toast: null }), 5000);
    },
    dismissToast: () => set({ toast: null }),
}));

export default useUiStore;

