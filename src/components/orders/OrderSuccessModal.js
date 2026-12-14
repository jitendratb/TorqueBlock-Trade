"use client";

import { Modal } from "@/components/ui";
import OrderConfirmation from "./OrderConfirmation";

// The card must fit the screen without scrolling, so a long order is cut short here.
const MAX_ITEMS = 2;

export default function OrderSuccessModal({ open, onClose, order }) {
    if (!order) return null;

    return (
        <Modal
            open={open}
            onClose={onClose}
            label="Order Confirmed"
            className="max-w-lg rounded-3xl border-white/20 bg-white/[0.06] p-4 text-white backdrop-blur-3xl sm:p-6 compact:sm:p-4"
        >
            <OrderConfirmation order={order} onAction={onClose} compact maxItems={MAX_ITEMS} />
        </Modal>
    );
}
