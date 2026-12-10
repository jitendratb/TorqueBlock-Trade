import { api } from "@/api";

const BASE = "/trade-custom-orders/checkout";

// Orders Torque Block staff build for a dealer, opened from a link or QR code.
class CustomOrderService {
    static fetchCustomOrder = (token) => api.get(`${BASE}/${encodeURIComponent(token)}`);

    // Signs the dealer in and returns the order as cart lines.
    static startCustomOrderSession = (token) => api.post(`${BASE}/${encodeURIComponent(token)}/session`, {});
}

export default CustomOrderService;
export const { fetchCustomOrder, startCustomOrderSession } = CustomOrderService;
