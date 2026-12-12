"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { BILLING_FIELDS } from "@/constants/forms";
import { useSettings } from "@/context/SettingsContext";
import { splitGst } from "@/lib/format";
import { branchToBilling, profileToBilling } from "@/lib/formHelpers";
import { CREDIT_PAYMENT, ONLINE_PAYMENT, customLineTotal } from "@/lib/orders";
import { useAccountStore, selectCanUseCredit, selectIsOwner, selectLockedBranch } from "@/store/accountStore";
import { useAuthStore, selectIsApproved } from "@/store/authStore";
import { useCatalogStore } from "@/store/catalogStore";
import { useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";
import { usePlaceOrder } from "./usePlaceOrder";

const HEAD_OFFICE = "head-office";
const isBillingReady = (billing) => BILLING_FIELDS.every((field) => !field.required || billing[field.name]);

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
    const autoPayToken = useUiStore((s) => s.autoPayToken);
    const endAutoPay = useUiStore((s) => s.endAutoPay);

    const account = useAccountStore((s) => s.account);
    const accountStatus = useAccountStore((s) => s.accountStatus);
    const loadAccount = useAccountStore((s) => s.loadAccount);
    const refreshAccount = useAccountStore((s) => s.refresh);
    const canUseCredit = useAccountStore(selectCanUseCredit);
    const lockedBranch = useAccountStore(selectLockedBranch);
    const canManageBranches = useAccountStore(selectIsOwner);

    const { placeOrder, ensureCanOrder } = usePlaceOrder();

    const [step, setStep] = useState("items");
    const [addressChoice, setAddressChoice] = useState("");
    const [resumeAfterLogin, setResumeAfterLogin] = useState(false);
    const [sending, setSending] = useState(false);
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    useEffect(() => {
        if (active && isApproved) {
            loadTradePrices();
            loadAccount();
        }
    }, [active, isApproved, loadTradePrices, loadAccount]);

    const lines = items.map((item) => {
        if (item.customOrderToken) {
            const lineTotal = customLineTotal(item);
            return { ...item, price: lineTotal / item.quantity, total: lineTotal };
        }
        const price = tradePrices?.[item.id] ?? null;
        return { ...item, price, total: price == null ? null : price * item.quantity };
    });
    const total = lines.reduce((sum, l) => sum + (l.total || 0), 0);
    const units = lines.reduce((sum, l) => sum + l.quantity, 0);

    const creditUsable = canUseCredit && (account?.availableCredit || 0) >= total;
    const totals = { total, ...splitGst(total, gstRate) };
    const currentStep = items.length && account ? step : "items";

    // Where the order is billed and delivered: the head office address, or one of the account's branches.
    const savedAddress = profile?.address?.id || !account?.billingAddress?.addressLine1 ? profile?.address : account.billingAddress;
    const branches = lockedBranch ? [lockedBranch] : account?.branches || [];
    const addressOptions = [
        { id: HEAD_OFFICE, label: "Head office", billing: profileToBilling({ ...profile, address: savedAddress }, account) },
        ...branches.map((branch) => ({
            id: branch.id,
            label: branch.branchName,
            code: branch.branchCode,
            branch,
            billing: branchToBilling(branch, account, profile),
        })),
    ].map((option) => ({ ...option, ready: isBillingReady(option.billing) }));

    // A member tied to one branch starts on it (when its address is complete); everyone else starts on the head office.
    const selectedAddress =
        addressOptions.find((o) => o.id === addressChoice) ||
        addressOptions.find((o) => o.id === lockedBranch?.id && o.ready) ||
        addressOptions[0];
    const billing = selectedAddress.billing;
    const billingReady = selectedAddress.ready;
    const toBranch = Boolean(selectedAddress.branch);
    // Credit is drawn against the chosen branch; head office orders use the member's branch or the first branch.
    const branchId = lockedBranch?.id || selectedAddress.branch?.id || account?.branches?.[0]?.id || null;

    const goToCredit = () => {
        if (ensureCanOrder()) setStep("credit");
    };

    const pay = async (isCredit) => {
        if (sending || (isCredit && !creditUsable) || !ensureCanOrder()) return;
        if (!billingReady) {
            notify("error", toBranch ? "This branch has no complete address. Add it under Branches in My Account." : "Add your business address in My Account before placing an order.");
            return;
        }
        setSending(true);
        let order;
        try {
            order = await placeOrder(lines, billing, isCredit ? CREDIT_PAYMENT : ONLINE_PAYMENT, { branchId, toBranch });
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

    // A custom order link (/pay/[token]) has filled the cart: pay online as after login. Credit dealers choose in the cart.
    const runAutoPay = useEffectEvent(() => {
        endAutoPay();
        const hasOrder = items.some((item) => item.customOrderToken === autoPayToken);
        if (hasOrder && isApproved && accountStatus === "ready" && !account?.canOrderOnCredit) pay(false);
    });

    const readyToAutoPay = Boolean(autoPayToken) && active && Boolean(profile) && !loginOpen && (!isApproved || isSettled(accountStatus));
    useEffect(() => {
        if (!readyToAutoPay) return;
        const timer = setTimeout(() => runAutoPay(), 0);
        return () => clearTimeout(timer);
    }, [readyToAutoPay]);

    return {
        items,
        lines,
        total,
        units,
        totals,
        gstRate,
        isApproved,
        isLoggedIn: Boolean(token),
        account,
        billing,
        billingReady,
        step,
        currentStep,
        setStep,
        creditUsable,
        addressOptions,
        selectedAddressId: selectedAddress.id,
        setAddressChoice,
        canManageBranches,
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

