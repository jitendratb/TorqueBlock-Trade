"use client";

import { memo } from "react";
import Link from "next/link";
import clsx from "clsx";
import { FiLock, FiShoppingCart } from "react-icons/fi";
import { Badge, Button, QuantityInput, ShareButtons } from "@/components/ui";
import { tyreHref } from "@/lib/catalog.utils";
import { INTERACTIVE } from "@/hooks/useCardLink";
import { useCartLine } from "@/hooks/useCartLine";
import { useUiStore } from "@/store/uiStore";
import StockBadge from "./StockBadge";
import TradePrice from "./TradePrice";

export const STOCK_GRID =
    "md:grid-cols-[minmax(7.5rem,1.4fr)_0.8fr_1.1fr_1fr_210px] lg:grid-cols-[minmax(9.5rem,1.3fr)_0.7fr_1fr_1.1fr_190px] xl:grid-cols-[minmax(8rem,1.4fr)_0.8fr_1.1fr_1.1fr_260px]";

const MOBILE_BUTTON = "!min-h-11 !rounded-xl !text-sm whitespace-nowrap";
export const ROW_HOVER = "cursor-pointer rounded-xl transition-all duration-300 hover:bg-white/[0.06] hover:ring-1 hover:ring-inset hover:ring-orange-500/35 hover:shadow-[0_0_30px_rgba(255,105,0,0.15)] active:bg-white/[0.08]";

// With onClick (product page, product cards) the size opens the size popup, otherwise it links to the size page.
function SizeLabel({ href, onClick, children }) {
    const className = "truncate text-[15px] lg:text-base font-bold leading-none text-white";
    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={clsx(className, "cursor-pointer underline decoration-white/20 underline-offset-4 transition-colors hover:text-orange-500 hover:decoration-orange-500/60")}>
                {children}
            </button>
        );
    }
    return href ? (
        <Link href={href} className={clsx(className, "transition-colors hover:text-orange-500")}>
            {children}
        </Link>
    ) : (
        <p className={className}>{children}</p>
    );
}

export function FitmentBadge({ position }) {
    return (
        <Badge tone="zinc" bordered className="h-6 shrink-0 !py-0 text-[10px] uppercase tracking-wider">
            {position || "Front / Rear"}
        </Badge>
    );
}

function LoginForPrice({ onClick, children }) {
    return (
        <Button
            variant="link"
            size="sm"
            uppercase={false}
            onClick={onClick}
            title="Login to unlock trade wholesale prices"
            icon={<FiLock />}
            className="whitespace-nowrap"
        >
            {children}
        </Button>
    );
}

// Table cell (md+): stacked price, centred.
function PriceCell({ size, tradePrice, isApproved, onLoginClick }) {
    if (!isApproved) {
        return (
            <LoginForPrice onClick={onLoginClick}>
                <span className="hidden xl:inline">Login for trade price</span>
                <span className="xl:hidden">Login for price</span>
            </LoginForPrice>
        );
    }
    return <TradePrice price={tradePrice ?? size.tradePrice} />;
}

// Mobile row and size popup: one framed strip, same shape before and after login.
export function PriceStrip({ size, tradePrice, isApproved, onLoginClick }) {
    const price = tradePrice ?? size.tradePrice;
    const showsPrice = isApproved && Boolean(price);

    return (
        <div
            className={clsx(
                "flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3.5 py-2",
                showsPrice ? "border-orange-500/25 bg-orange-500/[0.07]" : "border-white/[0.06] bg-white/[0.03]"
            )}
        >
            <span className={clsx("text-[10px] font-bold uppercase tracking-[0.14em]", showsPrice ? "text-orange-500" : "text-zinc-500")}>
                Trade price
            </span>
            {isApproved ? (
                <TradePrice price={price} layout="inline" />
            ) : (
                <LoginForPrice onClick={onLoginClick}>Login to view</LoginForPrice>
            )}
        </div>
    );
}

// Add to Cart (or quantity once in the cart) + Order Now. Used by the mobile row and the size popup.
export function CartActions({ cart, label, onOrder }) {
    return (
        <div className="grid grid-cols-2 gap-2.5">
            {!cart.inCart ? (
                <Button
                    variant="outline"
                    size="md"
                    uppercase={false}
                    full
                    disabled={cart.unavailable}
                    onClick={cart.addToCart}
                    icon={<FiShoppingCart className="text-base" />}
                    className={MOBILE_BUTTON}
                >
                    Add to Cart
                </Button>
            ) : (
                <QuantityInput
                    variant="orange"
                    value={cart.quantity}
                    min={1}
                    max={cart.max}
                    disabled={cart.unavailable}
                    onChange={cart.setQuantity}
                    onRemove={cart.removeLine}
                    label={`Quantity for ${label}`}
                    className="!h-11 w-full justify-between [&>input]:flex-1 [&>button]:w-11"
                />
            )}
            <Button
                variant="primary"
                size="md"
                uppercase={false}
                full
                disabled={cart.unavailable}
                onClick={onOrder || cart.orderNow}
                className={MOBILE_BUTTON}
            >
                Order Now
            </Button>
        </div>
    );
}

function StockRow({ product, size, isApproved, tradePrice, onSelect }) {
    const openLogin = useUiStore((s) => s.openLogin);
    const cart = useCartLine(product, size, tradePrice);
    const { unavailable, inCart } = cart;

    const href = tyreHref(product, size);
    const shareTitle = `${product.name} ${size.size}`;
    const select = onSelect ? () => onSelect(size) : undefined;
    const selectRow = (event) => {
        const control = event.target.closest?.(INTERACTIVE);
        // The row carries data-card-ignore itself (so the product card leaves it alone); only controls inside it count.
        if ((control && control !== event.currentTarget) || window.getSelection?.()?.toString()) return;
        event.preventDefault();
        select();
    };

    const copyLink = href && <ShareButtons path={href} title={shareTitle} size="xs" iconOnly copyOnly />;

    return (
        <div
            onClick={select && selectRow}
            data-card-ignore={select ? "" : undefined}
            className={clsx(
                "py-4 md:py-3.5",
                select && ["-mx-2 px-2", ROW_HOVER],
                unavailable && "opacity-50"
            )}
        >
            {/* Mobile (< md) */}
            <div className="flex flex-col gap-3 md:hidden">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2 [&>:first-child]:shrink-0 [&>:first-child]:overflow-visible">
                        <SizeLabel href={href} onClick={select}>{size.size}</SizeLabel>
                        <FitmentBadge position={size.position} />
                        {copyLink && <span className="hidden min-[360px]:inline-flex">{copyLink}</span>}
                    </div>
                    <StockBadge size={size} badgeSize="md" />
                </div>

                <PriceStrip size={size} tradePrice={tradePrice} isApproved={isApproved} onLoginClick={openLogin} />

                <CartActions cart={cart} label={shareTitle} />
            </div>

            {/* Tablet & desktop (md+) */}
            <div className={clsx("hidden md:grid items-center gap-4", STOCK_GRID)}>
                <div className="flex min-w-0 items-center justify-center gap-2">
                    <SizeLabel href={href} onClick={select}>{size.size}</SizeLabel>
                    {copyLink}
                </div>
                <div className="justify-self-center">
                    <FitmentBadge position={size.position} />
                </div>
                <div className="justify-self-center">
                    <StockBadge size={size} badgeSize="md" />
                </div>
                <div className="justify-self-center">
                    <PriceCell size={size} tradePrice={tradePrice} isApproved={isApproved} onLoginClick={openLogin} />
                </div>
                <div className="flex items-center justify-center gap-2">
                    {!inCart ? (
                        <Button
                            variant="outline"
                            size="md"
                            uppercase={false}
                            disabled={unavailable}
                            onClick={cart.addToCart}
                            icon={<FiShoppingCart />}
                            className="whitespace-nowrap"
                        >
                            <span className="xl:hidden">Add</span>
                            <span className="hidden xl:inline">Add to Cart</span>
                        </Button>
                    ) : (
                        <QuantityInput
                            variant="orange"
                            value={cart.quantity}
                            min={1}
                            max={cart.max}
                            disabled={unavailable}
                            onChange={cart.setQuantity}
                            onRemove={cart.removeLine}
                            label={`Quantity for ${shareTitle}`}
                        />
                    )}
                    <Button variant="primary" size="md" uppercase={false} disabled={unavailable} onClick={cart.orderNow} className="min-w-[4.5rem]">
                        Order
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default memo(StockRow);
