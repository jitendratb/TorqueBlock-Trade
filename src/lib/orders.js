// Order helpers shared by checkout, the success screen and order history.

export const CREDIT_PAYMENT = "Pay on Credit";
export const ONLINE_PAYMENT = "Razorpay";

export const isCreditPayment = (paymentMethod) => String(paymentMethod || "").toLowerCase().includes("credit");


export const customLineTotal = ({ quantity, customQuantity, customPrice, extraUnitPrice }) => {
    const customUnits = Math.min(quantity, customQuantity);
    return customUnits * customPrice + (quantity - customUnits) * (extraUnitPrice || 0);
};

const CONFIRMED_STATUSES = new Set([
    "confirmed",
    "processing",
    "rtd",
    "shipped",
    "dispatched",
    "in transit",
    "out for delivery",
    "out_for_delivery",
    "partial",
    "delivered",
]);
const CANCELLED_STATUSES = new Set(["cancelled", "failed", "returned"]);

// Backend delivery / order status → one of the three filter groups: pending | confirmed | cancelled.
export function orderStatusGroup(order) {
    const raw = String(order?.delivery?.status || order?.orderStatus || "pending").toLowerCase();
    if (CANCELLED_STATUSES.has(raw)) return "cancelled";
    if (CONFIRMED_STATUSES.has(raw)) return "confirmed";
    return "pending";
}

export const orderItemTotal = (item) => item.totalPrice ?? (item.unitPrice || 0) * (item.quantity || 1);

export const orderTotal = (order) =>
    order.paidAmount ?? order.totalAmount ?? (order.items || []).reduce((sum, item) => sum + orderItemTotal(item), 0);
