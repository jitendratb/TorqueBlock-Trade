"use client";

import { BsLightningChargeFill } from "react-icons/bs";
import { FaArrowRightLong } from "react-icons/fa6";
import { FiCreditCard, FiLogIn } from "react-icons/fi";
import { Button } from "@/components/ui";
import CartLineItem from "./CartLineItem";
import DeliveryAddress from "./DeliveryAddress";
import OrderSummary from "./OrderSummary";

function CheckoutButton({ sending, onClick }) {
    return (
        <Button
            variant="primary"
            size="lg"
            uppercase={false}
            full
            loading={sending}
            loadingText="Opening Checkout"
            onClick={onClick}
            rightIcon={<FaArrowRightLong className="text-xs transition-transform duration-300 group-hover:translate-x-1" />}
            className="group"
        >
            Proceed to Checkout
        </Button>
    );
}

// function LoginButton({ onClick }) {
//     return (
//         <Button variant="subtle" size="lg" uppercase={false} full icon={<FiLogIn />} onClick={onClick}>
//             Proceed to Checkout
//         </Button>
//     );
// }

function PayButtons({ creditUsable, sending, onPayOnline, onCredit }) {
    return (
        <>
            <div className="grid grid-cols-2 gap-2.5">
                <Button
                    variant="subtle"
                    size="lg"
                    uppercase={false}
                    full
                    icon={<FiCreditCard className="text-orange-500" />}
                    disabled={!creditUsable || sending}
                    onClick={onCredit}
                    className="!px-2 max-[359px]:!text-xs"
                >
                    Pay on Credit
                </Button>
                <Button
                    variant="primary"
                    size="lg"
                    uppercase={false}
                    full
                    icon={<BsLightningChargeFill />}
                    loading={sending}
                    loadingText="Opening…"
                    onClick={onPayOnline}
                    className="!px-2 max-[359px]:!text-xs"
                >
                    Pay Online
                </Button>
            </div>
            {!creditUsable && (
                <p className="text-[11px] text-rose-400">Available credit is less than the order total. Pay online or settle pending invoices.</p>
            )}
        </>
    );
}

export default function ItemsStep({
    lines,
    totals,
    gstRate,
    isApproved,
    // isLoggedIn,
    address,
    onRemove,
    onQuantity,
    showCredit,
    creditUsable,
    sending,
    onPayOnline,
    onCredit,
    onClose,
}) {
    return (
        <>
            <div className="custom-scroll min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
                {lines.map((line) => (
                    <CartLineItem key={line.id} line={line} onQuantity={onQuantity} onRemove={onRemove} />
                ))}
            </div>

            <footer className="shrink-0 space-y-3 border-t border-white/[0.06] p-4">
                {isApproved ? (
                    <>
                        <DeliveryAddress {...address} />
                        <OrderSummary totals={totals} gstRate={gstRate} />
                        {showCredit ? (
                            <PayButtons creditUsable={creditUsable} sending={sending} onPayOnline={onPayOnline} onCredit={onCredit} />
                        ) : (
                            <CheckoutButton sending={sending} onClick={onPayOnline} />
                        )}
                    </>
                ) : (
                    <>
                        <CheckoutButton sending={sending} onClick={onPayOnline} />
                        
                        {/* {isLoggedIn ? <CheckoutButton sending={sending} onClick={onPayOnline} /> : <LoginButton onClick={onPayOnline} />} */}

                    </>
                )}
            </footer>
        </>
    );
}
