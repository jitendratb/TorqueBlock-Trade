import { api } from "@/api";
import { ONLINE_PAYMENT } from "@/lib/orders";

const ORDERS_BASE = "/user-orders";

class OrderService {
    static createOrder = ({ paymentMethod = ONLINE_PAYMENT, addressId, branchId, lines = [] }) =>
        api.post(`${ORDERS_BASE}/create`, {
            paymentMethod,
            orderType: "trade order",
            tradeBranch: branchId || undefined,
            customOrderToken: lines.find((line) => line.customOrderToken)?.customOrderToken,
            items: lines.map((line) => ({
                [line.isTube ? "tubeId" : "productId"]: line.id,
                productName: line.productName || undefined,
                Name: line.Name || line.productName || undefined,
                quantity: line.quantity,
                size: line.size,
                image: line.image || line.images?.[0] || undefined,
                addressId,
                deliveryMode: "standard",
            })),
        });

    static verifyOrderPayment = (payload) => api.post(`${ORDERS_BASE}/verify-payment`, payload);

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
export const { createOrder, verifyOrderPayment, fetchOrders } = OrderService;
