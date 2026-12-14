"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiActivity, FiCalendar, FiCheck, FiCheckCircle, FiChevronDown, FiCreditCard, FiExternalLink, FiMapPin, FiTruck, FiXCircle, } from "react-icons/fi";
import { Badge, CustomImage } from "@/components/ui";
import { formatDate, formatINR, formatOrderId } from "@/lib/format";
import { formatAddress } from "@/lib/formHelpers";
import { extractOrderItemImage } from "@/lib/image";
import { isCreditPayment, orderItemTotal, orderStatusGroup, orderTotal } from "@/lib/orders";

const STATUS_BADGE = {
    cancelled: { tone: "rose", Icon: FiXCircle, label: "Cancelled" },
    confirmed: { tone: "emerald", Icon: FiCheckCircle, label: "Confirmed" },
    pending: { tone: "amber", Icon: FiActivity, label: "Pending" },
};

// Order journey shown as a progress bar. Each backend status maps to how far the order has got.
const STEPS = ["Placed", "Confirmed", "Shipped", "Delivered"];
const STEP_OF = {
    pending: 0,
    confirmed: 1,
    processing: 1,
    rtd: 1,
    shipped: 2,
    dispatched: 2,
    "in transit": 2,
    out_for_delivery: 2,
    "out for delivery": 2,
    partial: 2,
    delivered: 3,
};

const PAYMENT_TONE = { paid: "emerald", pending: "amber", partially_paid: "amber", failed: "rose", refunded: "sky", partially_refunded: "sky" };

const LABEL = "text-[10px] font-bold uppercase tracking-wider text-zinc-400";
const humanize = (value) => String(value || "").replace(/_/g, " ");

function ProgressSteps({ status }) {
    const current = STEP_OF[status] ?? 0;
    return (
        <ol className="grid grid-cols-4 gap-1.5" aria-label="Order progress">
            {STEPS.map((step, i) => {
                const done = i <= current;
                return (
                    <li key={step} aria-current={i === current ? "step" : undefined}>
                        <span aria-hidden="true" className={clsx("block h-1 rounded-full", done ? "bg-orange-500" : "bg-white/15")} />
                        <span className={clsx("mt-1 flex items-center gap-0.5 text-[10px] font-bold", i === current ? "text-orange-500" : done ? "text-zinc-300" : "text-zinc-500")}>
                            {done && <FiCheck aria-hidden="true" size={10} strokeWidth={3} />}
                            {step}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function OrderItemRow({ item }) {
    const productName = item.productName || item.productId?.availableTyres?.productName || item.productId?.hero?.title || "Motorcycle Tyre";
    const sizeLabel = item.size || item.productId?.size || "";
    const brandName = item.productId?.brand?.name || item.brand || "";
    const quantity = item.quantity || 1;

    return (
        <li className="flex items-center gap-2.5 p-2.5">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                <CustomImage src={extractOrderItemImage(item)} alt={productName} fill sizes="44px" imageClassName="object-contain" />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-bold text-white">{productName}</p>
                <p className="mt-1 truncate text-[11px] text-zinc-400">
                    {sizeLabel && <span className="font-black text-orange-500">{sizeLabel} · </span>}
                    {brandName && <span className="font-bold uppercase tracking-wider">{brandName} · </span>}
                    Qty {quantity}
                    {item.unitPrice ? ` × ${formatINR(item.unitPrice)}` : ""}
                </p>
            </div>
            <p className="shrink-0 text-[13px] font-black text-white">{formatINR(orderItemTotal(item))}</p>
        </li>
    );
}

function DetailBlock({ Icon, title, children }) {
    return (
        <div className="rounded-xl border border-white/10 bg-black/15 p-3">
            <p className={clsx(LABEL, "mb-1.5 flex items-center gap-1.5")}>
                <Icon aria-hidden="true" className="text-orange-500" /> {title}
            </p>
            <div className="space-y-0.5 text-[11px] text-zinc-300">{children}</div>
        </div>
    );
}

function OrderDetails({ order }) {
    const trackingNumber = order.delivery?.trackingNumber || order.trackingNumber;
    const trackingUrl = order.delivery?.trackingUrl || order.trackingUrl;
    const courierName = order.delivery?.courierName || order.courierName;
    const address = order.items?.[0]?.address;
    const txn = order.transactionId || order.paymentId;

    return (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <DetailBlock Icon={FiTruck} title="Delivery">
                <p className="capitalize">Status: <strong className="text-white">{humanize(order.delivery?.status || order.orderStatus || "pending")}</strong></p>
                {courierName && <p>Courier: <strong className="text-white">{courierName}</strong></p>}
                {trackingNumber && <p>Tracking #: <strong className="font-mono text-white">{trackingNumber}</strong></p>}
                {trackingUrl && (
                    <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-orange-500 hover:underline">
                        Track shipment <FiExternalLink size={11} />
                    </a>
                )}
                {!courierName && !trackingNumber && <p className="text-zinc-400">Tracking details appear once the order ships.</p>}
            </DetailBlock>

            <DetailBlock Icon={FiCreditCard} title="Payment">
                <p>Method: <strong className="text-white">{order.paymentMethod || "Bank Transfer"}</strong></p>
                <p className="capitalize">Status: <strong className="text-white">{humanize(order.paymentStatus || "pending")}</strong></p>
                {txn && <p className="break-all font-mono text-[11px] text-zinc-400">Txn: {txn}</p>}
            </DetailBlock>

            <DetailBlock Icon={FiMapPin} title="Delivery address">
                {address && typeof address === "object" ? (
                    <p>
                        {address.fullName && <strong className="block text-white">{address.fullName}</strong>}
                        {formatAddress(address)}
                    </p>
                ) : (
                    <p className="text-zinc-400">{address ? "Address recorded on order file" : "Registered business address"}</p>
                )}
            </DetailBlock>
        </div>
    );
}

// One order in the order history: glass card with the order number, status, progress, items, total and details.
export default function OrderCard({ order, branch }) {
    const [expanded, setExpanded] = useState(false);
    const group = orderStatusGroup(order);
    const status = STATUS_BADGE[group];
    const rawStatus = String(order.delivery?.status || order.orderStatus || "pending").toLowerCase();
    const items = order.items || [];
    const units = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const orderRef = formatOrderId(order._id) || `TB-${String(order.transactionId || "").slice(-6).toUpperCase()}`;
    const paymentStatus = order.paymentStatus;
    const detailsId = `order-details-${order._id || orderRef}`;

    return (
        <article className="rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-md transition-colors hover:border-white/30 sm:p-4">
            {/* Order number, status, date and total */}
            <header className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-black text-white sm:text-[15px]">Order #{orderRef}</h3>
                        <Badge tone={status.tone} pill bordered icon={<status.Icon size={10} />} className="px-1.5 py-px text-[9px] uppercase tracking-wider">
                            {status.label}
                        </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                            <FiCalendar aria-hidden="true" className="text-orange-500" /> {formatDate(order.createdAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                            {units} {units === 1 ? "tyre" : "tyres"}
                        </span>
                        {branch && (
                            <span className="inline-flex items-center gap-1">
                                <FiMapPin aria-hidden="true" className="text-orange-500" /> {branch.branchName} ({branch.branchCode})
                            </span>
                        )}
                    </p>
                </div>

                <div className="shrink-0 text-right">
                    <p className="text-base font-black leading-tight text-white sm:text-lg">{formatINR(orderTotal(order))}</p>
                    <div className="mt-1 flex flex-wrap justify-end gap-1">
                        {isCreditPayment(order.paymentMethod) && (
                            <Badge tone="orange" pill bordered className="px-1.5 py-px text-[9px] font-bold">
                                Credit
                            </Badge>
                        )}
                        {paymentStatus && (
                            <Badge tone={PAYMENT_TONE[paymentStatus] || "zinc"} pill bordered className="px-1.5 py-px text-[9px] font-bold capitalize">
                                {humanize(paymentStatus)}
                            </Badge>
                        )}
                    </div>
                </div>
            </header>

            {/* Progress, or the cancelled note */}
            <div className="mt-3">
                {group === "cancelled" ? (
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-rose-400">
                        <FiXCircle aria-hidden="true" /> This order was {humanize(rawStatus)}.
                    </p>
                ) : (
                    <ProgressSteps status={rawStatus} />
                )}
            </div>

            <ul className="mt-3 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-black/15">
                {items.map((item, idx) => (
                    <OrderItemRow key={item._id || idx} item={item} />
                ))}
            </ul>

            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-controls={detailsId}
                className="ml-auto mt-2 flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 text-[11px] font-bold text-orange-500 transition-colors hover:text-orange-400"
            >
                {expanded ? "Hide details" : "Order details"}
                <FiChevronDown aria-hidden="true" className={clsx("transition-transform duration-200", expanded && "rotate-180")} />
            </button>
            {expanded && (
                <div id={detailsId} className="mt-2">
                    <OrderDetails order={order} />
                </div>
            )}
        </article>
    );
}
