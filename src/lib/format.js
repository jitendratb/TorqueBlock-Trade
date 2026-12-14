import { toMobile } from "./validation";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatINR = (value) => (value == null || Number.isNaN(Number(value)) ? "—" : inr.format(Number(value)));

const count = new Intl.NumberFormat("en-IN");

export const formatCount = (value) => count.format(Number(value) || 0);

export const formatRating = (value) => (Number(value) || 0).toFixed(1);

// "+91 98765 43210" for a 10-digit Indian mobile; anything else is shown as given.
export const formatMobile = (phone) => {
    const digits = toMobile(phone);
    return digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : String(phone ?? "");
};

export const formatPercent = (value) => `${Math.round((value || 0) * 100)}%`;

export const formatDate = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : "";
};

// Prices are GST-inclusive; split for the invoice preview using the rate from trade settings.
export const splitGst = (total, rate = 0) => {
    const taxable = Math.round(total / (1 + rate));
    return { taxable, gst: total - taxable };
};

// Short, human-friendly order reference: the last 6 characters of the order id.
export const formatOrderId = (id) => (id ? `TB-${String(id).slice(-6).toUpperCase()}` : "");

export const whatsappLink = (number, message = "") => number ? `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}` : "";

// Title Case formatter for text inputs (1st letter of each word capital, rest small; preserves spaces while typing).
export const toTitleCase = (value) =>
    String(value ?? "").toLowerCase().replace(/(^|[\s.,/()-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
