"use client";

import { FiArrowLeft } from "react-icons/fi";
import { Button, Drawer, SectionLabel } from "@/components/ui";
import { useCheckout } from "@/hooks/useCheckout";
import { useUiStore } from "@/store/uiStore";
import { CartCountBadge } from "./CartTitle";
import CheckoutFlow from "./CheckoutFlow";
import OrderSuccessModal from "./OrderSuccessModal";

// Step title in the side menu's section style.
function StepLabel({ step, units, onBack }) {
    if (step === "credit") {
        return (
            <div className="flex items-center gap-2.5">
                <Button
                    variant="secondary"
                    size="sm"
                    iconOnly
                    onClick={() => onBack("items")}
                    aria-label="Back to cart"
                    icon={<FiArrowLeft size={16} />}
                />
                <SectionLabel className="!mb-0 flex-1">Pay on Credit</SectionLabel>
            </div>
        );
    }
    return (
        <SectionLabel className="!mb-0" trailing={<CartCountBadge units={units} className="normal-case tracking-normal" />}>
            Shopping Cart
        </SectionLabel>
    );
}

// Checkout drawer, laid out like the side menu: items -> Razorpay popup, or items -> credit confirmation.
export default function OrderDrawer() {
    const open = useUiStore((s) => s.orderListOpen);
    const setOpen = useUiStore((s) => s.setOrderListOpen);
    const close = () => setOpen(false);

    const checkout = useCheckout({ active: open, onOrderComplete: close });
    const hasItems = checkout.items.length > 0;

    return (
        <>
            <Drawer
                open={open}
                onClose={close}
                label="Shopping cart"
                header={
                    <div className="mr-3 min-w-0 flex-1">
                        <StepLabel
                            step={hasItems ? checkout.currentStep : "items"}
                            units={hasItems ? checkout.units : 0}
                            onBack={checkout.setStep}
                        />
                    </div>
                }
            >
                <CheckoutFlow checkout={checkout} onClose={close} />
            </Drawer>

            <OrderSuccessModal
                open={Boolean(checkout.confirmedOrder)}
                onClose={checkout.clearConfirmedOrder}
                order={checkout.confirmedOrder}
            />
        </>
    );
}
