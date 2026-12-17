"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiArrowRight, FiCheck, FiCheckCircle, FiCopy, FiPackage, FiShield } from "react-icons/fi";
import { Button, Logo } from "@/components/ui";
import { copyText } from "@/lib/clipboard";
import { formatINR, formatOrderId } from "@/lib/format";
import { CREDIT_PAYMENT, isCreditPayment } from "@/lib/orders";

export default function OrderConfirmation({
    order,
    badgeText,
    title,
    subtitle,
    onAction,
    secondaryHref = null,
    secondaryLabel = "Continue Shopping",
    compact = false,
    maxItems = null,
}) {
    const [copied, setCopied] = useState(false);

    if (!order) return null;

    const orderId = String(order._id || order.id || "").toUpperCase();
    const displayId = orderId ? `#${formatOrderId(orderId)}` : "#TB-ORDER";
    const paymentId = order.paymentId || order.transactionId || "";
    const totalAmount = order.paidAmount || order.total || order.amount || 0;
    const address = order.billingAddress || order.address || {};
    const items = order.items || [];
    const isCredit = isCreditPayment(order.paymentMethod);
    const visibleLimit = maxItems ?? items.length;
    const hiddenItems = Math.max(0, items.length - visibleLimit);

    const handleCopy = async () => {
        if (!(await copyText(orderId))) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const defaultBadge = isCredit
        ? `Approved Pay on Credit${order.creditDays ? ` · Net ${order.creditDays} Days` : ""}`
        : "Payment Verified · Trade Order Placed";

    const defaultSubtitle = isCredit
        ? "Your order has been placed on credit and charged to your approved company credit limit. Our warehouse team is preparing your tyres for dispatch."
        : "Your trade tyre order has been successfully placed. Our dispatch team is queuing your tyres from the hub.";

    return (
        <div className="flex flex-col items-center text-center">
            <Logo href={null} className={clsx("mx-auto mb-2 w-[84px]", compact && "compact:mb-1.5 compact:w-[68px]")} />

            <div className={clsx("relative mb-2.5", compact && "short:hidden")}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30">
                    <FiCheckCircle size={22} />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-orange-500/60 bg-zinc-950 text-xs text-orange-500 shadow-md">
                    <FiShield size={10} />
                </div>
            </div>

            <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-orange-500 sm:text-[11px]">
                <FiCheckCircle className="text-xs text-orange-500" />
                {badgeText || defaultBadge}
            </span>

            <h2 className={clsx("font-display text-xl font-black tracking-tight text-white sm:text-2xl", compact && "compact:text-xl")}>
                {title || (
                    <>
                        Order <span className="text-orange-500">Confirmed!</span>
                    </>
                )}
            </h2>
            <p className={clsx("mt-1 max-w-sm font-sans text-xs leading-normal text-zinc-300", compact && "compact:hidden")}>
                {subtitle || defaultSubtitle}
            </p>

            <div
                className={clsx(
                    "mt-3.5 w-full divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 [&>*]:py-2",
                    compact && "compact:mt-2.5 compact:p-3 compact:[&>*]:py-1.5 short:[&>*]:py-1"
                )}
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            Order Reference
                        </p>
                        <p className="flex items-center gap-2 font-mono text-sm font-bold text-white">
                            {displayId}
                            {orderId && (
                                <Button
                                    variant="text"
                                    size="xs"
                                    iconOnly
                                    onClick={handleCopy}
                                    title="Copy Order ID"
                                    aria-label="Copy Order ID"
                                    icon={copied ? <FiCheck className="text-orange-500" /> : <FiCopy size={12} />}
                                />
                            )}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            {isCredit ? "Credit Invoiced" : "Amount Paid"}
                        </p>
                        <p className="font-display text-lg font-black text-orange-500">
                            {formatINR(totalAmount)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-zinc-300">Payment Method:</span>
                    <span className="font-bold text-orange-500">
                        {isCredit ? CREDIT_PAYMENT : "Razorpay Online"}
                    </span>
                </div>

                {isCredit ? (
                    <div className="flex items-center justify-between gap-3 text-xs font-medium text-amber-400">
                        <span>Payment Terms:</span>
                        <span className="font-bold">
                            {order.creditDays ? `Net ${order.creditDays} Days (Pay on Credit)` : CREDIT_PAYMENT}
                        </span>
                    </div>
                ) : paymentId ? (
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-300">
                        <span>Payment ID (Razorpay):</span>
                        <span className="min-w-0 truncate font-mono text-[11px] font-semibold text-white">
                            {paymentId}
                        </span>
                    </div>
                ) : null}

                {(address.businessName || address.contactName || address.city) && (
                    <div className="text-xs">
                        <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            Delivery &amp; Invoicing To
                        </p>
                        <p className="font-bold text-white">
                            {address.businessName || address.contactName}
                            {address.gstin ? ` · GSTIN ${address.gstin}` : ""}
                        </p>
                        <p className="mt-0.5 line-clamp-2 break-words font-sans text-[11px] leading-normal text-zinc-300">
                            {[address.addressLine1, address.addressLine2, address.city, address.state, address.pincode]
                                .filter(Boolean)
                                .join(", ")}
                        </p>
                    </div>
                )}

                {items.length > 0 && (
                    <div>
                        <p className="mb-1 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            <FiPackage size={12} className="text-orange-500" /> Ordered Tyres (
                            {items.reduce((s, i) => s + (i.quantity || 1), 0)} Units)
                        </p>
                        <div className="space-y-0.5">
                            {items.slice(0, visibleLimit).map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between gap-3 text-xs text-white">
                                    <span className="min-w-0 truncate text-[11px]">
                                        {item.productName || item.size || "Tyre"}{" "}
                                        {item.Name || item.Size ? `(${item.size || item.Size})` : ""}
                                    </span>
                                    <span className="text-[11px] font-bold text-white">
                                        x{item.quantity || 1}
                                    </span>
                                </div>
                            ))}
                            {hiddenItems > 0 && (
                                <p className="text-[11px] font-semibold text-orange-500">+{hiddenItems} more in My Orders</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <p className={clsx("mt-2.5 font-sans text-[11px] text-zinc-400", compact && "compact:hidden")}>
                A confirmation and tax invoice update will also be shared on WhatsApp.
            </p>

            <div className={clsx("mt-3.5 grid w-full grid-cols-2 gap-2.5", compact && "compact:mt-2.5")}>
                <Button
                    href="/orders"
                    onClick={onAction}
                    variant="gradient"
                    size="md"
                    full
                    className="max-sm:!px-2 max-sm:!text-[11px] max-sm:!tracking-normal"
                    rightIcon={<FiArrowRight />}
                >
                    View My Orders
                </Button>
                <Button
                    href={secondaryHref || undefined}
                    variant="secondary"
                    size="md"
                    onClick={onAction}
                    full
                    className="max-sm:!px-2 max-sm:!text-[11px] max-sm:!tracking-normal"
                >
                    {secondaryLabel}
                </Button>
            </div>
        </div>
    );
}
