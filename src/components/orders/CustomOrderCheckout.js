"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiCheckCircle, FiClock } from "react-icons/fi";
import { Button, ErrorState, LoadingState } from "@/components/ui";
import { formatINR, formatOrderId } from "@/lib/format";
import { isCreditPayment } from "@/lib/orders";
import { fetchCustomOrder, startCustomOrderSession } from "@/services/CustomOrderService";
import { useAuthStore, userIdFromToken } from "@/store/authStore";
import { useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";
import OrderConfirmation from "./OrderConfirmation";

// AppProviders restores the session and cart after this page mounts; changing them earlier would be overwritten.
const whenHydrated = (store) =>
    store.persist.hasHydrated()
        ? Promise.resolve()
        : new Promise((resolve) => {
            const unsubscribe = store.persist.onFinishHydration(() => {
                unsubscribe();
                resolve();
            });
        });

function ResultCard({ icon, title, children }) {
    return (
        <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-center sm:p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30">
                {icon}
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">{title}</h1>
            {children}
            <Button href="/" variant="ghost" size="md" className="mt-6">
                Continue to Torque Block Trade
            </Button>
        </div>
    );
}

// Order link / QR: signs the dealer in, puts the order in the cart and opens Razorpay from the cart drawer.
export default function CustomOrderCheckout({ token }) {
    const router = useRouter();
    const [view, setView] = useState(null);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        const openOrder = async () => {
            const order = (await fetchCustomOrder(token)).data;
            if (order.status !== "open") {
                if (order.status === "paid") {
                    await whenHydrated(useOrderListStore);
                    useOrderListStore.getState().clearCustomOrder(token);
                }
                if (active) setView(order);
                return;
            }

            const session = (await startCustomOrderSession(token)).data;
            await Promise.all([whenHydrated(useAuthStore), whenHydrated(useOrderListStore)]);
            if (!active) return;

            const auth = useAuthStore.getState();
            if (userIdFromToken(auth.token || "") !== session.userId) {
                // Logging out first clears the previous account's prices and credit details.
                if (auth.token) auth.logout();
                await auth.startSession(session.token);
            } else if (!auth.profile) {
                await auth.loadProfile();
            }
            if (!active) return;

            useOrderListStore.getState().addCustomOrder(session.items);
            useUiStore.getState().startAutoPay(token);
            router.replace("/");
        };

        openOrder().catch((err) => {
            if (!active) return;
            if (err.status === 409 || err.status === 410) {
                fetchCustomOrder(token).then(
                    async (res) => {
                        if (res.data?.status === "paid") {
                            await whenHydrated(useOrderListStore);
                            useOrderListStore.getState().clearCustomOrder(token);
                        }
                        if (active) setView(res.data);
                    },
                    () => active && setError(err)
                );
            } else {
                setError(err);
            }
        });

        return () => {
            active = false;
        };
    }, [token, router, attempt]);

    if (error) {
        return (
            <ErrorState
                title={error.status === 404 ? "Order link not found" : "Could not open your order"}
                error={error}
                onRetry={error.status === 404 ? undefined : () => {
                    setError(null);
                    setAttempt((n) => n + 1);
                }}
            />
        );
    }

    if (view?.status === "paid") {
        const order = view.order;
        const isCredit = isCreditPayment(order?.paymentMethod);
        const orderRef = order?._id ? `Order ${formatOrderId(order._id)}` : "This order";
        const amount = order?.paidAmount ?? view.total;
        const amountText = amount ? ` (${formatINR(amount)})` : "";

        if (order?._id) {
            return (
                <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-white shadow-2xl sm:p-7">
                    <OrderConfirmation
                        order={{ ...order, paidAmount: amount }}
                        badgeText={
                            isCredit
                                ? `Order Placed · Pay on Credit${order.creditDays ? ` · Net ${order.creditDays} Days` : ""}`
                                : "Payment Verified · Trade Order Placed"
                        }
                        title={
                            isCredit ? (
                                <>
                                    Order Already <span className="text-orange-500">Placed</span>
                                </>
                            ) : (
                                <>
                                    Order Already <span className="text-orange-500">Paid</span>
                                </>
                            )
                        }
                        subtitle={
                            isCredit
                                ? `${orderRef} for ${view.customerName} was placed on credit${amountText}. Here is your order confirmation:`
                                : `${orderRef} for ${view.customerName} was paid${amountText}. Here is your order confirmation:`
                        }
                        secondaryHref="/"
                        secondaryLabel="Continue to Torque Block Trade"
                    />
                </div>
            );
        }

        return (
            <ResultCard
                icon={<FiCheckCircle size={26} />}
                title={isCredit ? "Order already placed" : "Order already paid"}
            >
                <p className="mt-2 text-sm text-zinc-300">
                    {orderRef} for {view.customerName} {isCredit ? "was placed on credit" : "was paid"}
                    {amountText}. You can track it in My Orders.
                </p>
            </ResultCard>
        );
    }

    if (view?.status === "expired") {
        return (
            <ResultCard icon={<FiClock size={26} />} title="Order link expired">
                <p className="mt-2 text-sm text-zinc-300">
                    This order link for {view.customerName} has expired. Please ask Torque Block for a new one.
                </p>
            </ResultCard>
        );
    }

    return <LoadingState message="Opening your order..." subtext="Signing you in and adding the tyres to your cart." />;
}
