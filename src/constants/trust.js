import { BsHeadset, BsPatchCheck } from "react-icons/bs";
import { FaFileInvoice, FaShieldAlt, FaTruck } from "react-icons/fa";
import { FiPackage, FiShield, FiTag, FiTruck } from "react-icons/fi";

// Trade social proof shown in the home hero (desktop card + mobile pill).
export const TRADE_PROOF = {
    dealers: "1,500+",
    headlineLead: "Trusted by",
    headlineTail: "Businesses",
    subline: "Across India",
};

// Trust bar under the hero search.
export const TRADE_HIGHLIGHTS = [
    { Icon: FiTag, label: "Business Pricing on Approval" },
    { Icon: FiPackage, label: "Real-Time Stock Availability" },
    { Icon: FiTruck, label: "Pan-India Delivery" },
];

// "Why buy from Torque Block" tiles on the tyre page.
export const PRODUCT_ASSURANCES = [
    { Icon: FiShield, title: "Secure Payments", text: "Safe online checkout" },
    { Icon: BsPatchCheck, title: "100% Genuine Products", text: "Authentic branded tyres" },
    { Icon: BsHeadset, title: "Expert Guidance", text: "Tyre advice when needed" },
];

// Badges in the footer's bottom bar.
export const FOOTER_BADGES = [
    { Icon: FaShieldAlt, label: "100% Genuine Products" },
    { Icon: FaFileInvoice, label: "GST Invoice" },
    { Icon: FaTruck, label: "Pan-India Delivery" },
];
