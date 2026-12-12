"use client";

import { memo } from "react";
import { FiLock, FiTrash2 } from "react-icons/fi";
import { CustomImage, QuantityInput } from "@/components/ui";
import { formatINR } from "@/lib/format";

// One cart line: product photo, brand, name with size, fitment, quantity stepper, price and a clear remove button.
function CartLineItem({ line, onQuantity, onRemove }) {
    const hasPrice = line.price != null;
    const lineTotal = line.total ?? (hasPrice ? line.price * line.quantity : null);
    const extraUnits = line.customOrderToken ? line.quantity - line.customQuantity : 0;
    const priceNote = extraUnits > 0 ? `${line.customQuantity} × ${formatINR(line.customPrice)} + ${extraUnits} × ${formatINR(line.extraUnitPrice)}` : line.quantity > 1 ? `${formatINR(line.price)} each` : null;
    const itemLabel = [line.productName, line.size].filter(Boolean).join(" ");

    return (
        <article className="group relative flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-2 transition-colors duration-300 hover:border-orange-500/40">

            <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-lg">
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 bottom-1 h-10 rounded-full bg-orange-500/20 blur-xl" />
                <CustomImage
                    src={line.image}
                    alt={itemLabel}
                    fill
                    sizes="68px"
                    imageClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
                <h4 className="truncate pr-6 text-[13px] font-black leading-tight text-white">{line.productName}</h4>

                {(line.size || line.position) && (
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {line.size && <span className="text-xs font-black leading-none text-orange-500">{line.size}</span>}
                        {line.position && <span className="rounded border border-white/10 px-1 py-px text-[8px] font-bold uppercase tracking-wider text-zinc-400">{line.position}</span>}
                    </div>
                )}

                <div className="mt-1.5 flex items-center justify-between gap-2">
                    <QuantityInput
                        variant="mini"
                        value={line.quantity}
                        onChange={(q) => onQuantity(line.id, q)}
                        label={`Quantity for ${itemLabel}`}
                    />
                    {hasPrice ? (
                        <div className="text-right leading-tight">
                            <p className="text-[13px] font-black text-white">{formatINR(lineTotal)}</p>
                            {priceNote && <p className="text-[10px] text-zinc-500">{priceNote}</p>}
                        </div>
                    ) : (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] font-bold text-zinc-400">
                            <FiLock size={9} className="text-orange-500" /> Login for trade pricing
                        </span>
                    )}
                </div>
            </div>

            <button
                type="button"
                onClick={() => onRemove(line.id)}
                aria-label={`Remove ${itemLabel}`}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:border-orange-500/50 hover:text-orange-400"
            >
                <FiTrash2 size={13} />
            </button>
        </article>
    );
}

export default memo(CartLineItem);
