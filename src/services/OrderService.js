import { api } from "@/api";

// Logged-in user's orders live on /user-orders; GoKwik checkout lives on /gokwik.
const ORDERS_BASE = "/user-orders";
const GOKWIK_BASE = "/gokwik";

// Trade order placement, GoKwik checkout, and order history.
class OrderService {
    static createOrder = ({ paymentMethod = "Pay on Credit", addressId, branchId, lines = [] }) =>
        api.post(`${ORDERS_BASE}/create`, {
            paymentMethod,
            orderType: "trade order",
            tradeBranch: branchId || undefined,
            items: lines.map((line) => ({
                productId: line.id,
                quantity: line.quantity,
                size: line.size,
                image: line.image || line.images?.[0] || undefined,
                addressId,
                deliveryMode: "standard",
            })),
        });

    static startGokwikCheckout = ({ branchId, couponId, lines = [] }) =>
        api.post(
            `${GOKWIK_BASE}/checkout`,
            {
                orderType: "trade order",
                tradeBranch: branchId || undefined,
                couponId,
                items: lines.map((line) => ({
                    productId: line.id,
                    quantity: line.quantity,
                })),
            },
            { silent: true }
        );

    static getGokwikCheckout = (cartId) =>
        api.get(`${GOKWIK_BASE}/checkout/${encodeURIComponent(cartId)}`, { silent: true });

    static fetchOrders = ({ page = 1, limit = 10, status, search } = {}) =>
        api.get(`${ORDERS_BASE}/history`, {
            params: {
                page,
                limit,
                status: status && status !== "all" ? status : undefined,
                search: search?.trim() || undefined,
            },
        });
}

export default OrderService;
export const { createOrder, startGokwikCheckout, getGokwikCheckout, fetchOrders } = OrderService;
