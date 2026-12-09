"use client";

import { toLine, useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";

// Cart state and actions for one tyre size, shared by the size rows and the size popup.
export function useCartLine(product, size, tradePrice) {
    const add = useOrderListStore((s) => s.add);
    const setQuantity = useOrderListStore((s) => s.setQuantity);
    const remove = useOrderListStore((s) => s.remove);
    const quantity = useOrderListStore((s) => s.items.find((i) => i.id === size.id)?.quantity || 0);
    const notify = useUiStore((s) => s.notify);
    const setOrderListOpen = useUiStore((s) => s.setOrderListOpen);

    const name = `${product.name} (${size.size})`;

    return {
        quantity,
        inCart: quantity > 0,
        unavailable: size.availability === "out_of_stock" || !(tradePrice ?? size.tradePrice),
        max: size.availability === "in_stock" && size.stock ? size.stock : 999,
        addToCart: () => {
            add(toLine(product, size, 1));
            notify("success", `Added 1 × ${name} to cart.`);
        },
        setQuantity: (q) => setQuantity(size.id, q),
        removeLine: () => {
            remove(size.id);
            notify("info", `Removed ${name} from cart.`);
        },
        // Adds one if the size is not in the cart yet, then opens the cart drawer.
        orderNow: () => {
            if (quantity === 0) add(toLine(product, size, 1));
            setOrderListOpen(true);
        },
    };
}

export default useCartLine;
