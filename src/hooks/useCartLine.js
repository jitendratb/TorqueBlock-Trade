"use client";

import { toLine, useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";
import { fetchProductFamily } from "@/services/CatalogService";

// Cart state and actions for one tyre size, shared by the size rows and the size popup.
export function useCartLine(product, size, tradePrice) {
    const add = useOrderListStore((s) => s.add);
    const setQuantity = useOrderListStore((s) => s.setQuantity);
    const remove = useOrderListStore((s) => s.remove);
    const rename = useOrderListStore((s) => s.rename);
    const quantity = useOrderListStore((s) => s.items.find((i) => i.id === size.id)?.quantity || 0);
    const notify = useUiStore((s) => s.notify);
    const setOrderListOpen = useUiStore((s) => s.setOrderListOpen);

    // /trade/stock has no size hero.title, but the tyre's family data does (usually cached already by the card).
    const nameFromFamily = () =>
        fetchProductFamily(product.identifier).then((family) => {
            const title = family?.sizesIds?.find((s) => String(s._id) === String(size.id))?.hero?.title;
            if (title) rename(size.id, title);
        });

    return {
        quantity,
        inCart: quantity > 0,
        unavailable: size.availability === "out_of_stock" || !(tradePrice ?? size.tradePrice),
        max: size.availability === "in_stock" && size.stock ? size.stock : 999,
        addToCart: () => {
            const line = toLine(product, size, 1);
            add(line);
            notify("success", "Added to cart", line);
            nameFromFamily();
        },
        setQuantity: (q) => setQuantity(size.id, q),
        removeLine: () => {
            remove(size.id);
            notify("removed", "Removed from cart", toLine(product, size, 1));
        },
        // Adds one if the size is not in the cart yet, then opens the cart drawer.
        orderNow: () => {
            if (quantity === 0) {
                add(toLine(product, size, 1));
                nameFromFamily();
            }
            setOrderListOpen(true);
        },
    };
}

export default useCartLine;
