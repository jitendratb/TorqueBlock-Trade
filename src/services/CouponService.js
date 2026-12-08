import { api } from "@/api";

class CouponService {
    static applyCoupon = async (name) => (
        await api.post("/coupon-v2/apply-coupon", { name }, { silent: true })).data;
}

export default CouponService;
export const { applyCoupon } = CouponService;
