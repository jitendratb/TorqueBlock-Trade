"use client";

import { memo } from "react";
import { FiTrash2 } from "react-icons/fi";
import { Button, CustomImage, QuantityInput } from "@/components/ui";
import { formatINR } from "@/lib/format";

function SpecTag({ children }) {
    return (
        <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-px text-[9px] font-semibold text-zinc-300">
            {children}
        </span>
    );
}

// One cart line: product tile, name, size/position tags, quantity stepper and line total.
function CartLineItem({ line, onQuantity, onRemove }) {
    const hasPrice = line.price != null;
    const lineTotal = line.total ?? (hasPrice ? line.price * line.quantity : null);
    // Units beyond a custom order's quantity cost the trade price, so one "each" price would be wrong.
    const extraUnits = line.customOrderToken ? line.quantity - line.customQuantity : 0;
    const priceNote = extraUnits > 0
        ? `${line.customQuantity} × ${formatINR(line.customPrice)} + ${extraUnits} × ${formatINR(line.extraUnitPrice)}`
        : line.quantity > 1 ? `${formatINR(line.price)} each` : null;

    return (
        <article className="group relative flex gap-2.5 rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-2.5 transition-colors duration-300 hover:border-orange-500/40">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white/[0.04] ring-1 ring-white/10">
                <CustomImage
                    src={line.image}
                    alt={line.productName}
                    fill
                    sizes="64px"
                    imageClassName="object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        {line.brandName && (
                            <p className="text-[9px] font-black uppercase tracking-[0.14em] text-orange-500">{line.brandName}</p>
                        )}
                        <h4 className="truncate text-[13px] font-bold leading-snug text-white">{line.productName}</h4>
                    </div>
                    <Button
                        variant="text"
                        size="xs"
                        iconOnly
                        onClick={() => onRemove(line.id)}
                        aria-label={`Remove ${line.productName} ${line.size}`}
                        icon={<FiTrash2 />}
                        className="-mr-1 -mt-1 shrink-0 text-zinc-500 hover:!text-rose-400"
                    />
                </div>

                {(line.size || line.position) && (
                    <div className="mt-1 flex flex-wrap gap-1">
                        {line.size && <SpecTag>{line.size}</SpecTag>}
                        {line.position && <SpecTag>{line.position}</SpecTag>}
                    </div>
                )}

                <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
                    <QuantityInput
                        variant="glass"
                        value={line.quantity}
                        onChange={(q) => onQuantity(line.id, q)}
                        label={`Quantity for ${line.productName} ${line.size}`}
                    />
                    {hasPrice ? (
                        <div className="text-right leading-tight">
                            <p className="text-[13px] font-black text-white">{formatINR(lineTotal)}</p>
                            {priceNote && <p className="text-[10px] text-zinc-500">{priceNote}</p>}
                        </div>
                    ) : (
                        <span className="text-[10px] font-semibold text-zinc-400">Price on approval</span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default memo(CartLineItem);
