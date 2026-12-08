"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUiStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { ensureTradeAddress, findAddress } from "@/services/AddressService";
import { fetchOutOfStockIds } from "@/services/CatalogService";
import { createOrder, getGokwikCheckout, startGokwikCheckout } from "@/services/OrderService";
import { closeGokwikCheckout, loadGokwikScript, openGokwikCheckout } from "@/lib/gokwik";

const shortId = (id = "") => String(id).slice(-6).toUpperCase();
const GOKWIK_POLL_ATTEMPTS = 10;
const GOKWIK_POLL_DELAY_MS = 2000;
const GOKWIK_WATCH_DELAY_MS = 3000;
const GOKWIK_WATCH_LIMIT_MS = 15 * 60 * 1000;
const GOKWIK_CLOSE_GRACE_MS = 3000;
const GOKWIK_CLOSE_ATTEMPTS = 3;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getPaidOrder = async (cartId) => (await getGokwikCheckout(cartId))?.data?.order || null;

async function pollGokwikOrder(cartId, attempts = GOKWIK_POLL_ATTEMPTS) {
    for (let attempt = 0; attempt < attempts; attempt++) {
        const order = await getPaidOrder(cartId);
        if (order) return order;
        if (attempt < attempts - 1) await wait(GOKWIK_POLL_DELAY_MS);
    }
    return null;
}

export function usePlaceOrder() {
    const router = useRouter();
    const token = useAuthStore((s) => s.token);
    const profile = useAuthStore((s) => s.profile);
    const notify = useUiStore((s) => s.notify);
    const openLogin = useUiStore((s) => s.openLogin);
    const setOrderListOpen = useUiStore((s) => s.setOrderListOpen);
    const setVerifyingPayment = useUiStore((s) => s.setVerifyingPayment);

    const ensureCanOrder = useCallback(() => {
        if (!token) {
            openLogin();
            return false;
        }
        if (!profile) {
            notify("info", "Loading your account, please try again in a moment.");
            return false;
        }
        if (profile.isApproved) return true;

        if (profile.address?.id) {
            notify("info", "Your trade account is awaiting activation. Ordering unlocks as soon as our team approves it.");
        } else {
            notify("info", "Complete your trade registration to unlock trade prices and ordering.");
            setOrderListOpen(false);
            router.push("/register");
        }
        return false;
    }, [token, profile, notify, openLogin, setOrderListOpen, router]);

    const placeOrder = useCallback(
        async (lines, billing, paymentMethod = "GoKwik", branchId = null, couponId = undefined) => {
            if (!lines.length || !ensureCanOrder()) return null;

            const isCredit = paymentMethod.toLowerCase().includes("credit");

            try {
                // The saved cart can be older than the stock, and the order API does not check it.
                const outOfStock = await fetchOutOfStockIds().catch(() => new Set());
                const unavailable = lines.filter((line) => outOfStock.has(String(line.id)));
                if (unavailable.length) {
                    const names = unavailable.map((line) => [line.productName, line.size].filter(Boolean).join(" ")).join(", ");
                    notify("error", `Out of stock: ${names}. Please remove out of stock items from your cart before proceeding.`);
                    return null;
                }

                if (isCredit) {
                    const address = await ensureTradeAddress(billing, profile.address);
                    const res = await createOrder({
                        paymentMethod: "Pay on Credit",
                        addressId: address.id,
                        branchId,
                        lines,
                    });
                    const orderData = res.data;
                    notify("success", `Trade Order #${shortId(orderData?._id)} placed on business credit.`);
                    return {
                        ...orderData,
                        confirmed: true,
                        paymentMethod: "Pay on Credit",
                        paymentId: `CREDIT-${shortId(orderData?._id)}`,
                        billingAddress: billing,
                        items: lines,
                    };
                }

                // No address here: the buyer picks it inside GoKwik, same as the website.
                const res = await startGokwikCheckout({ branchId, couponId, lines, });

                const { mid, environment, merchantCheckoutId, phoneNumber, total } = res?.data || {};
                if (!mid || !merchantCheckoutId) {
                    notify("error", res?.message || "Unable to start GoKwik checkout. Please try again.");
                    return null;
                }

                const sdkLoaded = await loadGokwikScript(environment);
                
                if (!sdkLoaded) {
                    notify("error", "Payment gateway failed to load. Please refresh the page and try again.");
                    return null;
                }

                setOrderListOpen(false);

                return new Promise((resolve) => {
                    let completing = false;
                    let settled = false;
                    let leaving = false;
                    const checkoutPath = window.location.pathname;
                    const finish = (value) => {
                        settled = true;
                        resolve(value);
                    };

                    const complete = async (paidOrder = null) => {
                        if (completing || settled) return;
                        completing = true;
                        closeGokwikCheckout();
                        setVerifyingPayment(true);
                        try {
                            const order = paidOrder || (await pollGokwikOrder(merchantCheckoutId));
                            if (!order) {
                                notify("warning", "Payment received. Your order is still being confirmed, please check My Orders in a minute.");
                                finish(null);
                                return;
                            }
                            const billingAddress = await findAddress(order.address).catch(() => null);
                            notify("success", "Payment successful! Trade order placed.");
                            finish({ ...order, confirmed: true, paidAmount: order.paidAmount || total, billingAddress });
                        } catch (err) {
                            notify("error", err.message || "Could not confirm your order. Please check My Orders.");
                            finish(null);
                        } finally {
                            setVerifyingPayment(false);
                        }
                    };

                    const leave = async (attempts) => {
                        if (leaving || completing || settled) return;
                        leaving = true;
                        // The popup may be closed after the money was already taken.
                        let checkFailed = false;
                        const order = await pollGokwikOrder(merchantCheckoutId, attempts).catch(() => {
                            checkFailed = true;
                            return null;
                        });
                        if (completing || settled) return;
                        if (order) {
                            complete(order);
                            return;
                        }
                        if (checkFailed) {
                            notify("warning", "Could not confirm your payment. Please check My Orders before paying again.");
                        } else {
                            notify("error", "Transaction failed. Your payment was not completed.");
                        }
                        finish(null);
                    };

                    // GoKwik's popup can stay on its loader after a successful payment and never send "order-complete".
                    const watchPayment = async () => {
                        const stopAt = Date.now() + GOKWIK_WATCH_LIMIT_MS;
                        while (Date.now() < stopAt) {
                            await wait(GOKWIK_WATCH_DELAY_MS);
                            if (leaving || completing || settled) return;
                            // Browser back leaves the page without GoKwik's "checkout-close" event.
                            if (window.location.pathname !== checkoutPath) {
                                closeGokwikCheckout();
                                leave(1);
                                return;
                            }
                            try {
                                const order = await getPaidOrder(merchantCheckoutId);
                                if (order) {
                                    // Lets GoKwik close its own bank tab before the popup is removed.
                                    await wait(GOKWIK_CLOSE_GRACE_MS);
                                    complete(order);
                                    return;
                                }
                            } catch (err) {
                                if (err.status === 401 || err.status === 404) return;
                            }
                        }
                    };

                    const opened = openGokwikCheckout({
                        mid,
                        environment,
                        merchantCheckoutId,
                        phoneNumber: phoneNumber || profile.phone || "",
                        onComplete: () => complete(),
                        onFailure: () => {
                            if (completing || settled) return;
                            notify("error", "Could not open GoKwik checkout. Please try again.");
                            finish(null);
                        },
                        onClose: () => leave(GOKWIK_CLOSE_ATTEMPTS),
                    });

                    if (!opened) {
                        notify("error", "Payment gateway is unavailable. Please try again.");
                        finish(null);
                        return;
                    }
                    watchPayment();
                });
            } catch (err) {
                notify("error", err.message || "Order failed. Please try again.");
                return null;
            }
        },
        [ensureCanOrder, profile, notify, setOrderListOpen, setVerifyingPayment]
    );

    return { placeOrder, ensureCanOrder };
}

export default usePlaceOrder;
