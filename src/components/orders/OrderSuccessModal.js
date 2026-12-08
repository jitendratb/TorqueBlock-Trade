"use client";

import { useState } from "react";
import { FiCheckCircle, FiCopy, FiCheck, FiArrowRight, FiPackage, FiShield } from "react-icons/fi";
import { Button, Logo, Modal } from "@/components/ui";
import { formatINR } from "@/lib/format";

// The card must fit the screen without scrolling, so a long order is cut short here.
const MAX_ITEMS = 2;

export default function OrderSuccessModal({ open, onClose, order }) {
    const [copied, setCopied] = useState(false);

    if (!order) return null;

    const orderId = String(order._id || order.id || "").toUpperCase();
    const displayId = orderId ? `#TB-${orderId.slice(-6)}` : "#TB-ORDER";
    const paymentId = order.paymentId || order.transactionId || "";
    const totalAmount = order.paidAmount || order.total || order.amount || 0;
    const address = order.billingAddress || order.address || {};
    const items = order.items || [];
    const hiddenItems = items.length - MAX_ITEMS;

    const handleCopy = () => {
        if (!orderId) return;
        navigator.clipboard?.writeText(orderId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            label="Order Confirmed"
            className="max-w-lg rounded-3xl border-white/20 bg-white/[0.06] p-4 text-white backdrop-blur-3xl sm:p-6 compact:sm:p-4"
        >
            <div className="flex flex-col items-center text-center">
                <Logo href={null} className="mx-auto mb-2 w-[84px] compact:mb-1.5 compact:w-[68px]" />

                <div className="relative mb-2.5 short:hidden">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30 text-white">
                        <FiCheckCircle size={22} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-zinc-950 border border-orange-500/60 flex items-center justify-center text-orange-400 text-xs shadow-md">
                        <FiShield size={10} />
                    </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider bg-orange-500/10 border border-orange-500/30 text-orange-400 mb-1.5">
                    <FiCheckCircle className="text-orange-500 text-xs" />
                    {order.paymentMethod?.toLowerCase().includes("credit") ? `Approved Pay on Credit · Net ${order.creditDays || " "} Days` : "Payment Verified · Trade Order Placed"}
                </span>

                <h2 className="text-xl sm:text-2xl compact:text-xl font-black text-white tracking-tight font-display">
                    Order <span className="text-orange-500">Confirmed!</span>
                </h2>
                <p className="mt-1 text-xs leading-normal text-zinc-300 max-w-sm font-sans compact:hidden">
                    {order.paymentMethod?.toLowerCase().includes("credit")
                        ? "Your order has been placed on credit and charged to your approved company credit limit. Our warehouse team is preparing your tyres for dispatch."
                        : "Your trade tyre order has been successfully placed. Our dispatch team is queuing your tyres from the hub."}
                </p>

                <div className="mt-3.5 w-full rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left divide-y divide-white/10 compact:mt-2.5 compact:p-3 [&>*]:py-2 compact:[&>*]:py-1.5 short:[&>*]:py-1 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                Order Reference
                            </p>
                            <p className="font-mono text-sm font-bold text-white flex items-center gap-2">
                                {displayId}
                                <Button
                                    variant="text"
                                    size="xs"
                                    iconOnly
                                    onClick={handleCopy}
                                    title="Copy Order ID"
                                    aria-label="Copy Order ID"
                                    icon={copied ? <FiCheck className="text-orange-400" /> : <FiCopy size={12} />}
                                />
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                {order.paymentMethod?.toLowerCase().includes("credit")
                                    ? "Credit Invoiced"
                                    : "Amount Paid"}
                            </p>
                            <p className="text-lg font-black text-orange-500 font-display">
                                {formatINR(totalAmount)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-zinc-300 font-medium">Payment Method:</span>
                        <span className="font-bold text-orange-400">
                            {order.paymentMethod?.toLowerCase().includes("credit")
                                ? "Pay on Credit"
                                : "GoKwik Online"}
                        </span>
                    </div>

                    {order.paymentMethod?.toLowerCase().includes("credit") ? (
                        <div className="text-xs flex items-center justify-between gap-3 text-amber-400 font-medium">
                            <span>Payment Terms:</span>
                            <span className="font-bold">Net {order.creditDays || 30} Days (Pay on Credit)</span>
                        </div>
                    ) : paymentId ? (
                        <div className="text-xs flex items-center justify-between gap-3 text-zinc-300">
                            <span>Payment ID (GoKwik):</span>
                            <span className="font-mono text-[11px] min-w-0 truncate text-white font-semibold">
                                {paymentId}
                            </span>
                        </div>
                    ) : null}

                    {(address.businessName || address.contactName || address.city) && (
                        <div className="text-xs">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                                Delivery &amp; Invoicing To
                            </p>
                            <p className="font-bold text-white">
                                {address.businessName || address.contactName}
                                {address.gstin ? ` · GSTIN ${address.gstin}` : ""}
                            </p>
                            <p className="text-zinc-300 text-[11px] mt-0.5 font-sans leading-normal break-words line-clamp-2">
                                {[address.addressLine1, address.addressLine2, address.city, address.state, address.pincode]
                                    .filter(Boolean)
                                    .join(", ")}
                            </p>
                        </div>
                    )}

                    {items.length > 0 && (
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1 flex items-center gap-1.5">
                                <FiPackage size={12} className="text-orange-400" /> Ordered Tyres (
                                {items.reduce((s, i) => s + (i.quantity || 1), 0)} Units)
                            </p>
                            <div className="space-y-0.5">
                                {items.slice(0, MAX_ITEMS).map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center gap-3 text-xs text-white">
                                        <span className="min-w-0 truncate text-[11px]">
                                            {item.productName || item.Name || "Tyre"}{" "}
                                            {item.size || item.Size ? `(${item.size || item.Size})` : ""}
                                        </span>
                                        <span className="font-bold text-white text-[11px]">
                                            x{item.quantity || 1}
                                        </span>
                                    </div>
                                ))}
                                {hiddenItems > 0 && (
                                    <p className="text-[11px] font-semibold text-orange-400">+{hiddenItems} more in My Orders</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <p className="mt-2.5 text-[11px] text-zinc-400 font-sans compact:hidden">
                    A confirmation and tax invoice update will also be shared on WhatsApp.
                </p>

                <div className="mt-3.5 grid w-full grid-cols-2 gap-2.5 compact:mt-2.5">
                    <Button href="/orders" onClick={onClose} variant="gradient" size="md" full className="max-sm:!px-2 max-sm:!text-[11px] max-sm:!tracking-normal" rightIcon={<FiArrowRight />}>
                        View My Orders
                    </Button>
                    <Button variant="secondary" size="md" onClick={onClose} full className="max-sm:!px-2 max-sm:!text-[11px] max-sm:!tracking-normal">
                        Continue Shopping
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
