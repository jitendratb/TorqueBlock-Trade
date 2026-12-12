"use client";

import { IoCartOutline } from "react-icons/io5";
import { Button } from "@/components/ui";
import CreditStep from "./CreditStep";
import ItemsStep from "./ItemsStep";

export default function CheckoutFlow({ checkout, onClose }) {
    const {
        items,
        lines,
        totals,
        gstRate,
        isApproved,
        isLoggedIn,
        account,
        billingReady,
        addressOptions,
        selectedAddressId,
        setAddressChoice,
        canManageBranches,
        currentStep,
        setStep,
        creditUsable,
        sending,
        setQuantity,
        remove,
        goToCredit,
        payOnline,
        payOnCredit,
    } = checkout;

    const address = { options: addressOptions, selectedId: selectedAddressId, onSelect: setAddressChoice, canManageBranches };

    if (items.length === 0) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 sm:px-6 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/5 bg-zinc-900/40 text-zinc-500 shadow-[inset_0_0_15px_rgba(255,255,255,0.02)]">
                    <IoCartOutline className="text-2xl" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-widest text-white">Your Cart is Empty</h3>
                    <p className="max-w-[260px] text-xs font-medium leading-relaxed text-zinc-400">
                        Browse live trade stock and add tyre sizes for your business order.
                    </p>
                </div>
                <Button href="/#stock" variant="subtle" size="md" onClick={onClose}>
                    Browse Tyre Stock
                </Button>
            </div>
        );
    }

    if (currentStep === "items") {
        return (
            <ItemsStep
                lines={lines}
                totals={totals}
                gstRate={gstRate}
                isApproved={isApproved}
                isLoggedIn={isLoggedIn}
                address={address}
                onRemove={remove}
                onQuantity={setQuantity}
                showCredit={Boolean(account?.canOrderOnCredit)}
                creditUsable={creditUsable}
                sending={sending}
                onPayOnline={payOnline}
                onCredit={goToCredit}
                onClose={onClose}
            />
        );
    }

    return (
        <CreditStep
            address={address}
            billingReady={billingReady}
            totals={totals}
            gstRate={gstRate}
            creditUsable={creditUsable}
            account={account}
            sending={sending}
            onPay={payOnCredit}
            onBack={() => setStep("items")}
            onClose={onClose}
        />
    );
}
