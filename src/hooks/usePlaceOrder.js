"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUiStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { ensureBranchAddress, ensureTradeAddress } from "@/services/AddressService";
import { checkOrderLines } from "@/services/CatalogService";
import { createOrder, verifyOrderPayment } from "@/services/OrderService";
import { formatOrderId } from "@/lib/format";
import { CREDIT_PAYMENT, ONLINE_PAYMENT, isCreditPayment } from "@/lib/orders";
import { loadRazorpayScript } from "@/lib/razorpay";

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
        // delivery: { branchId, toBranch } — toBranch delivers to that branch's own address instead of the head office.
        async (lines, billing, paymentMethod = ONLINE_PAYMENT, { branchId = null, toBranch = false } = {}) => {
            if (!lines.length || !ensureCanOrder()) return null;

            const isCredit = isCreditPayment(paymentMethod);

            try {
                // The saved cart can be older than the stock, and the order API does not check it.
                const { outOfStock, heroTitles } = await checkOrderLines(lines).catch(() => ({ outOfStock: new Set(), heroTitles: new Map() }));
                const unavailable = lines.filter((line) => outOfStock.has(String(line.id)));
                if (unavailable.length) {
                    const names = unavailable.map((line) => [line.productName, line.size].filter(Boolean).join(" ")).join(", ");
                    notify("error", `Out of stock: ${names}. Please remove out of stock items from your cart before proceeding.`);
                    return null;
                }

                // Check the gateway before creating the order, so a blocked script does not leave a pending order behind.
                if (!isCredit && !(await loadRazorpayScript())) {
                    notify("error", "Failed to load the Razorpay payment gateway. Please check your connection and try again.");
                    return null;
                }

                const address = toBranch ? await ensureBranchAddress(billing) : await ensureTradeAddress(billing, profile.address);
                const res = await createOrder({
                    paymentMethod: isCredit ? CREDIT_PAYMENT : ONLINE_PAYMENT,
                    addressId: address.id,
                    branchId,
                    // productName and Name carry the size's hero.title, also for older cart lines and custom order lines.
                    lines: lines.map((line) => {
                        const title = heroTitles.get(String(line.id));
                        return title ? { ...line, productName: title, Name: title } : line;
                    }),
                });
                const orderData = res.data;

                if (isCredit) {
                    notify("success", `Trade Order #${formatOrderId(orderData?._id)} placed on business credit.`);
                    return {
                        ...orderData,
                        confirmed: true,
                        paymentMethod: CREDIT_PAYMENT,
                        paymentId: `CREDIT-${formatOrderId(orderData?._id)}`,
                        billingAddress: billing,
                        items: lines,
                    };
                }

                const razorpayOrder = res.razorpayOrder;
                const razorpayKey = res.razorpayKey || process.env.NEXT_PUBLIC_RAZORPAY_KEY;
                if (!razorpayOrder?.id || !razorpayKey) {
                    notify("error", "Unable to start the Razorpay payment. Please try again.");
                    return null;
                }

                return await new Promise((resolve) => {
                    let finished = false;
                    const finish = (value) => {
                        if (finished) return;
                        finished = true;
                        resolve(value);
                    };

                    const rzp = new window.Razorpay({
                        key: razorpayKey,
                        amount: razorpayOrder.amount,
                        currency: razorpayOrder.currency || "INR",
                        name: "Torque Block Trade",
                        description: `Trade Order #${formatOrderId(orderData?._id)}`,
                        order_id: razorpayOrder.id,
                        prefill: {
                            name: billing.businessName || billing.contactName || profile.name || "",
                            email: billing.email || profile.email || "",
                            contact: billing.phone || profile.phone || "",
                        },
                        theme: { color: "#ff6900" },
                        handler: async (response) => {
                            setVerifyingPayment(true);
                            try {
                                const verifyRes = await verifyOrderPayment({
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_signature: response.razorpay_signature,
                                });
                                const confirmedData = verifyRes?.data || orderData;
                                if (verifyRes?.pending) {
                                    notify("info", verifyRes.message || "Payment received. Your order is being confirmed, please check My Orders shortly.");
                                } else {
                                    notify("success", "Payment successful! Trade order placed.");
                                }
                                finish({
                                    ...orderData,
                                    ...confirmedData,
                                    _id: confirmedData?._id || orderData?._id,
                                    confirmed: true,
                                    paymentId: response.razorpay_payment_id,
                                    paidAmount: confirmedData?.paidAmount || orderData?.paidAmount || razorpayOrder.amount / 100,
                                    billingAddress: billing,
                                    items: lines,
                                });
                            } catch (err) {
                                notify("error", err.message || "Payment verification failed. If money was deducted, please check My Orders or contact support.");
                                finish(null);
                            } finally {
                                setVerifyingPayment(false);
                            }
                        },
                        modal: {
                            ondismiss: () => {
                                if (finished) return;
                                notify("info", `Payment cancelled. Order #${formatOrderId(orderData?._id)} remains pending.`);
                                finish(null);
                            },
                        },
                    });

                    // Razorpay keeps its window open after a failed attempt so the buyer can retry.
                    rzp.on("payment.failed", (failResp) => {
                        notify("error", failResp?.error?.description || "Payment failed. Please try again.");
                    });
                    rzp.open();
                });
            } catch (err) {
                notify("error", err.message || "Order failed. Please try again.");
                return null;
            }
        },
        [ensureCanOrder, profile, notify, setVerifyingPayment]
    );

    return { placeOrder, ensureCanOrder };
}

export default usePlaceOrder;
