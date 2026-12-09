"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { BILLING_FIELDS } from "@/constants/forms";
import { useSettings } from "@/context/SettingsContext";
import { splitGst } from "@/lib/format";
import { profileToBilling } from "@/lib/formHelpers";
import { CREDIT_PAYMENT, ONLINE_PAYMENT } from "@/lib/orders";
import { useAccountStore, selectCanUseCredit, selectLockedBranch } from "@/store/accountStore";
import { useAuthStore, selectIsApproved } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import { useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";
import { usePlaceOrder } from "./usePlaceOrder";

export function useCheckout({ active = true, onOrderComplete } = {}) {
    const { gstRate } = useSettings();

    const { items, setQuantity, remove, clear } = useOrderListStore();
    const token = useAuthStore((s) => s.token);
    const isApproved = useAuthStore(selectIsApproved);
    const profile = useAuthStore((s) => s.profile);
    const loadProfile = useAuthStore((s) => s.loadProfile);
    const tradePrices = useCatalogStore((s) => s.tradePrices);
    const pricesStatus = useCatalogStore((s) => s.status);
    const loadTradePrices = useCatalogStore((s) => s.loadTradePrices);
    const loginOpen = useUiStore((s) => s.loginOpen);
    const notify = useUiStore((s) => s.notify);

    const account = useAccountStore((s) => s.account);
    const accountStatus = useAccountStore((s) => s.accountStatus);
    const loadAccount = useAccountStore((s) => s.loadAccount);
    const refreshAccount = useAccountStore((s) => s.refresh);
    const canUseCredit = useAccountStore(selectCanUseCredit);
    const lockedBranch = useAccountStore(selectLockedBranch);

    const { placeOrder, ensureCanOrder } = usePlaceOrder();

    const [step, setStep] = useState("items");
    const [branchChoice, setBranchChoice] = useState("");
    const [resumeAfterLogin, setResumeAfterLogin] = useState(false);
    const [sending, setSending] = useState(false);
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    useEffect(() => {
        if (active && isApproved) {
            loadTradePrices();
            loadAccount();
        }
    }, [active, isApproved, loadTradePrices, loadAccount]);

    const lines = items.map((item) => ({ ...item, price: tradePrices?.[item.id] ?? null }));
    const total = lines.reduce((sum, l) => sum + (l.price || 0) * l.quantity, 0);
    const units = lines.reduce((sum, l) => sum + l.quantity, 0);

    const creditUsable = canUseCredit && (account?.availableCredit || 0) >= total;
    const totals = { total, ...splitGst(total, gstRate) };
    const branchId = lockedBranch?.id || branchChoice || account?.branches?.[0]?.id || null;
    const currentStep = items.length && account ? step : "items";

    // Both online and credit orders bill and deliver to the saved business address.
    const savedAddress = profile?.address?.id || !account?.billingAddress?.addressLine1 ? profile?.address : account.billingAddress;
    const billing = profileToBilling({ ...profile, address: savedAddress }, account);
    const billingReady = BILLING_FIELDS.every((field) => !field.required || billing[field.name]);

    const goToCredit = () => {
        if (ensureCanOrder()) setStep("credit");
    };

    const pay = async (isCredit) => {
        if (sending || (isCredit && !creditUsable) || !ensureCanOrder()) return;
        if (!billingReady) {
            notify("error", "Add your business address in My Account before placing an order.");
            return;
        }
        setSending(true);
        let order;
        try {
            order = await placeOrder(lines, billing, isCredit ? CREDIT_PAYMENT : ONLINE_PAYMENT, branchId);
        } finally {
            setSending(false);
        }
        if (!order?.confirmed) return;

        setConfirmedOrder({
            ...order,
            paymentMethod: isCredit ? CREDIT_PAYMENT : ONLINE_PAYMENT,
            creditDays: account?.creditDays,
            paidAmount: order.paidAmount ?? totals.total,
            billingAddress: billing,
            items: lines,
        });
        clear();
        setStep("items");
        onOrderComplete?.();

        loadProfile();
        refreshAccount();
    };

    const payOnline = () => {
        if (token) return pay(false);
        ensureCanOrder();
        setResumeAfterLogin(true);
    };

    // Same as the website: payment continues after login. Credit dealers stay in the cart to choose how to pay.
    const resumePayment = useEffectEvent(() => {
        setResumeAfterLogin(false);
        const loaded = pricesStatus === "ready" && accountStatus === "ready";
        if (isApproved && loaded && !account?.canOrderOnCredit) pay(false);
    });

    const isSettled = (status) => status === "ready" || status === "error";
    const readyToResume = resumeAfterLogin && !loginOpen && (!isApproved || (isSettled(pricesStatus) && isSettled(accountStatus)));
    useEffect(() => {
        if (!readyToResume) return;
        const timer = setTimeout(() => resumePayment(), 0);
        return () => clearTimeout(timer);
    }, [readyToResume]);

    return {
        items,
        lines,
        total,
        units,
        totals,
        gstRate,
        isApproved,
        account,
        billing,
        billingReady,
        step,
        currentStep,
        setStep,
        creditUsable,
        branchId,
        setBranchChoice,
        lockedBranch,
        sending,
        confirmedOrder,
        clearConfirmedOrder: () => setConfirmedOrder(null),
        setQuantity,
        remove,
        goToCredit,
        payOnline,
        payOnCredit: () => pay(true),
    };
}

export default useCheckout;

