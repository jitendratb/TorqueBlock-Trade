"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiActivity, FiCalendar, FiCheckCircle, FiChevronDown, FiCreditCard, FiMapPin, FiTruck, FiXCircle } from "react-icons/fi";
import { Badge, Button, CustomImage } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/format";
import { formatAddress } from "@/lib/formHelpers";
import { extractOrderItemImage } from "@/lib/image";
import { isCreditPayment, orderItemTotal, orderStatusGroup, orderTotal } from "@/lib/orders";

const STATUS_BADGE = {
    cancelled: { tone: "rose", Icon: FiXCircle, label: "Cancelled" },
    confirmed: { tone: "emerald", Icon: FiCheckCircle, label: "Confirmed" },
    pending: { tone: "amber", Icon: FiActivity, label: "Pending" },
};

const DETAIL_HEADING = "text-[10px] font-black uppercase tracking-widest text-zinc-500";

function OrderItemRow({ item }) {
    const productName = item.productName || item.productId?.availableTyres?.productName || item.productId?.hero?.title || "Motorcycle Tyre";
    const sizeLabel = item.size || item.productId?.size || "";
    const brandName = item.productId?.brand?.name || item.brand || "";

    return (
        <div className="flex items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-sm transition-colors hover:bg-white/[0.06] sm:gap-4 sm:rounded-2xl sm:p-4">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 p-1 shadow-sm sm:h-14 sm:w-14">
                    <CustomImage src={extractOrderItemImage(item)} alt={productName} fill sizes="56px" imageClassName="object-contain p-0.5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                        {brandName && <span className="text-[10px] font-black uppercase tracking-wider text-orange-500">{brandName}</span>}
                        <Badge tone="orange" bordered className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider">
                            Tyre
                        </Badge>
                    </div>
                    <p className="truncate text-xs font-bold text-white sm:max-w-md sm:text-sm lg:max-w-xl">{productName}</p>
                    {sizeLabel && <p className="text-[11px] font-bold uppercase text-zinc-400">Size: {sizeLabel}</p>}
                    <p className="text-[11px] font-medium text-zinc-400">Qty: {item.quantity || 1}</p>
                </div>
            </div>
            <p className="shrink-0 text-right font-mono text-sm font-black text-white sm:text-base">{formatINR(orderItemTotal(item))}</p>
        </div>
    );
}

function OrderDetails({ order }) {
    const trackingNumber = order.delivery?.trackingNumber || order.trackingNumber;
    const courierName = order.delivery?.courierName || order.courierName;
    const address = order.items?.[0]?.address;

    return (
        <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs shadow-inner backdrop-blur-md sm:rounded-2xl md:grid-cols-3 md:p-5">
            <div className="space-y-1">
                <p className={DETAIL_HEADING}>Delivery Details</p>
                {trackingNumber && (
                    <p className="flex items-center gap-1 font-semibold text-zinc-300">
                        <FiTruck aria-hidden="true" className="text-orange-500" /> Tracking #{trackingNumber}
                    </p>
                )}
                {courierName && <p className="font-semibold text-zinc-400">Courier: {courierName}</p>}
                <p className="font-semibold capitalize text-zinc-300">Status: {order.delivery?.status || order.orderStatus || "Pending"}</p>
            </div>

            <div className="space-y-1">
                <p className={DETAIL_HEADING}>Payment</p>
                <p className="font-semibold capitalize text-zinc-300">Method: {order.paymentMethod || "Bank Transfer"}</p>
                <p className="font-semibold capitalize text-zinc-300">Payment Status: {order.paymentStatus || "Pending"}</p>
                {(order.transactionId || order.paymentId) && (
                    <p className="font-mono text-[10px] text-zinc-400">Txn: {order.transactionId || order.paymentId}</p>
                )}
            </div>

            <div className="space-y-1">
                <p className={DETAIL_HEADING}>Delivery Address</p>
                {address && typeof address === "object" ? (
                    <p className="font-medium text-zinc-300">
                        {address.fullName && <span className="block font-bold text-white">{address.fullName}</span>}
                        {formatAddress(address)}
                    </p>
                ) : (
                    <p className="text-zinc-400">{address ? "Address recorded on order file" : "Registered Trade Hub Address"}</p>
                )}
            </div>
        </div>
    );
}

// One order in the order history: reference, status, items and an expandable details panel.
export default function OrderCard({ order, branch }) {
    const [expanded, setExpanded] = useState(false);
    const status = STATUS_BADGE[orderStatusGroup(order)];
    const StatusIcon = status.Icon;
    const orderRef = order._id ? `#${String(order._id).toUpperCase()}` : `#TB-${String(order.transactionId || "").slice(-8).toUpperCase()}`;

    return (
        <article className="relative space-y-3.5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] via-white/[0.02] to-transparent p-4 shadow-xl backdrop-blur-xl transition hover:border-white/20 sm:rounded-3xl sm:p-5 md:p-6">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-orange-500/5 blur-3xl" />

            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Order Reference</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-black text-white sm:text-sm">
                        <span>{orderRef}</span>
                        <span aria-hidden="true" className="font-normal text-zinc-600">|</span>
                        <span className="flex items-center gap-1.5 font-sans text-xs font-medium text-zinc-400">
                            <FiCalendar aria-hidden="true" className="shrink-0 text-xs text-orange-500" />
                            {formatDate(order.createdAt)}
                        </span>
                    </div>
                    {branch && (
                        <p className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-zinc-400">
                            <FiMapPin aria-hidden="true" className="text-orange-400" />
                            Branch:{" "}
                            <strong className="text-zinc-300">
                                {branch.branchName} ({branch.branchCode})
                            </strong>
                        </p>
                    )}
                </div>

                <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-4">
                    {isCreditPayment(order.paymentMethod) && (
                        <Badge tone="amber" pill bordered icon={<FiCreditCard size={11} />} className="px-2.5 py-1 text-[10px] uppercase tracking-wider">
                            Pay on Credit
                        </Badge>
                    )}
                    <Badge
                        tone={status.tone}
                        pill
                        bordered
                        icon={<StatusIcon className="text-xs" />}
                        className="px-2.5 py-1 text-[11px] uppercase tracking-wider sm:px-3 sm:text-xs"
                    >
                        {status.label}
                    </Badge>
                    <div className="pl-1 text-right">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">Total Paid</p>
                        <p className="font-mono text-base font-black leading-tight text-amber-400 sm:text-lg">{formatINR(orderTotal(order))}</p>
                    </div>
                </div>
            </header>

            <div className="space-y-2.5">
                {order.items?.map((item, idx) => (
                    <OrderItemRow key={item._id || idx} item={item} />
                ))}
            </div>

            <div className="pt-1">
                <Button
                    variant="text"
                    size="xs"
                    uppercase
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    rightIcon={<FiChevronDown className={clsx("text-xs transition-transform duration-200", expanded && "rotate-180")} />}
                >
                    View details
                </Button>
                {expanded && <OrderDetails order={order} />}
            </div>
        </article>
    );
}
