"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useOrderListStore = create(
    persist(
        (set) => ({
            items: [],

            add: (line) =>
                set((state) => {
                    const existing = state.items.find((i) => i.id === line.id);
                    return {
                        items: existing
                            ? state.items.map((i) => (i.id === line.id ? { ...i, quantity: i.quantity + line.quantity } : i))
                            : [...state.items, line],
                    };
                }),
            setQuantity: (id, quantity) => set((state) => ({ items: state.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i)) })),
            remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
            // Sets both name fields of a cart line to the size's hero.title.
            rename: (id, name) => set((state) => ({ items: state.items.map((i) => (i.id === id ? { ...i, productName: name, Name: name } : i)) })),
            clear: () => set({ items: [] }),
            // A custom order link replaces the cart, so the dealer pays exactly the order Torque Block prepared.
            addCustomOrder: (lines) => set({ items: lines }),
            clearCustomOrder: (token) =>
                set((state) => ({
                    items: state.items.filter((i) => i.customOrderToken !== token),
                })),
        }),
        { name: "trade-order-list", skipHydration: true, partialize: ({ items }) => ({ items }) }
    )
);

export const selectUnits = (state) => state.items.reduce((sum, i) => sum + i.quantity, 0);

export const toLine = (product, size, quantity) => ({
    id: size.id,
    // The size's hero.title. /trade/stock does not send it, so the family name stands in until useCartLine renames the line.
    productName: size.hero?.title || product.name,
    Name: size.hero?.title || product.name,
    brandId: product.brand?.id || null,
    brandName: product.brand?.name || "",
    image: size.images?.[0] || product.image || product.images?.[0] || "",
    images: (size.images && size.images.length > 0) ? size.images : (product.images || []),
    size: size.size,
    position: size.position,
    spec: size.spec,
    quantity,
});

export default useOrderListStore;
