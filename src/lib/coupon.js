// Must match the coupon rules in the backend's GoKwik StartCheckout, which sets the charged amount.
export function getCouponSavings(lines, coupon) {
    if (!coupon) return 0;

    const brandRules = coupon.brand || [];
    const productIds = (coupon.productIds || []).map(String);
    const lineTotal = (line) => (line.price || 0) * line.quantity;
    const total = lines.reduce((sum, line) => sum + lineTotal(line), 0);
    const value = (rule) => Number(rule.discountValue) || 0;
    const ruleDiscount = (rule, line) =>
        rule.discountCategory === "percentage" ? (lineTotal(line) * value(rule)) / 100 : value(rule) * line.quantity;

    let savings;
    if (!brandRules.length && !productIds.length) {
        savings = coupon.discountCategory === "percentage" ? (total * value(coupon)) / 100 : value(coupon);
    } else {
        savings = lines.reduce((sum, line) => {
            const brandRule = line.brandId && brandRules.find((rule) => String(rule.brandId) === String(line.brandId));
            if (brandRule) return sum + ruleDiscount(brandRule, line);
            return productIds.includes(String(line.id)) ? sum + ruleDiscount(coupon, line) : sum;
        }, 0);
    }

    return Math.min(total, Math.round(savings * 100) / 100);
}
