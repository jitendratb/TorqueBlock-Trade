"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { FiBriefcase, FiCreditCard, FiFileText, FiHome, FiLayers, FiLogOut, FiPackage, FiSearch, FiTruck, FiUser } from "react-icons/fi";
import { IoMdMenu } from "react-icons/io";
import { IoCartOutline } from "react-icons/io5";
import clsx from "clsx";
// Direct file imports (not the folder index): site ↔ orders ↔ catalog indexes would import each other in a loop.
import HeaderSearch from "@/components/catalog/HeaderSearch";
import { CartCountBadge } from "@/components/orders/CartTitle";
import { Button, Drawer, ListButton, SectionLabel } from "@/components/ui";
import { POLICIES } from "@/constants/policies";
import { useSettings } from "@/context/SettingsContext";
import { brandNames } from "@/lib/catalog.utils";
import { whatsappLink } from "@/lib/format";
import { useAuthStore } from "@/store/authStore";
import { selectUnits, useOrderListStore } from "@/store/orderStore";
import { useUiStore } from "@/store/uiStore";
import BrandLockup from "./BrandLockup";

const PORTAL_NAV = [
    { label: "Home", path: "/", Icon: FiHome },
    { label: "My Orders", path: "/orders", requireAuth: true, Icon: FiFileText },
    { label: "My Profile", path: "/account", requireAuth: true, Icon: FiUser },
];

const TRADE_SERVICES = [
    { title: "Tyres by Category", path: "/tyres", Icon: FiLayers },
    { title: "Live Stock & Inventory", path: "/search", Icon: FiPackage },
    { title: "Tyre Size & Fitment Search", path: "/search", Icon: FiSearch },
    { title: "Trade Credit & Invoicing", path: "/account", requireAuth: true, Icon: FiCreditCard },
    { title: "Order Tracking", path: "/orders", requireAuth: true, Icon: FiTruck },
];

// Login / Register / Cart in the bar: same height, padding and weight (hidden on phones, where the menu has them).
const HEADER_ACTION = "hidden md:inline-flex shrink-0 !font-semibold md:px-3 lg:px-4";

const EXPERT_WHATSAPP_MESSAGE ="Hi Torque Block! I'd like to talk to a tyre expert about trade requirements and stock availability.";

export default function Header({ searchIndex = [], brands = [] }) {
    const pathname = usePathname();
    const router = useRouter();
    const settings = useSettings();
    const token = useAuthStore((s) => s.token);
    const logout = useAuthStore((s) => s.logout);
    const units = useOrderListStore(selectUnits);
    const menuOpen = useUiStore((s) => s.menuOpen);
    const setMenuOpen = useUiStore((s) => s.setMenuOpen);
    const openLogin = useUiStore((s) => s.openLogin);
    const setOrderListOpen = useUiStore((s) => s.setOrderListOpen);
    const [scrolled, setScrolled] = useState(false);

    const brandExamples = brandNames(brands);
    // Same behaviour as www.torqueblock.com: hidden at the top of Home (where HeroSearch lives),
    // smoothly revealed on scroll and always visible on every inner page.
    const showSearch = pathname !== "/" || scrolled;

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname, setMenuOpen]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const expertLink = whatsappLink(settings.contact?.whatsapp, EXPERT_WHATSAPP_MESSAGE);
    const closeMenu = () => setMenuOpen(false);
    const go = (path, requireAuth = false) => () => {
        if (requireAuth && !token) return openLogin();
        closeMenu();
        router.push(path);
    };

    return (
        <div>
            {/* Same behaviour as the main website header: full-width frosted bar at the top,
                floating rounded pill (1rem from the top) once the page is scrolled. */}
            <header
                data-scrolled={scrolled}
                className={`fixed inset-x-0 z-50 w-full pointer-events-none transition-all duration-300 ease-in-out ${scrolled
                    ? "top-4 bg-transparent" : "top-0 bg-white/20 backdrop-blur-sm"}`}
            >
                <nav
                    data-scrolled={scrolled}
                    className={`pointer-events-auto mx-auto flex w-full max-w-7xl items-center justify-between gap-2 md:gap-4 rounded-2xl border p-3.5 sm:p-4 text-white transition-all duration-300 ease-in-out ${scrolled
                        ? "border-white/30 bg-white/20 backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.04)]" : "border-transparent"}`}
                >
                    <BrandLockup name={settings.companyName} priority />

                    <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:gap-3 lg:gap-4">
                        <div
                            aria-hidden={!showSearch}
                            className={clsx(
                                "min-w-0 flex-1 transition-all duration-500 ease-in-out",
                                showSearch
                                    ? "max-w-[500px] lg:max-w-sm xl:max-w-md translate-x-0 opacity-100 visible"
                                    : "max-w-0 translate-x-4 opacity-0 invisible pointer-events-none overflow-hidden"
                            )}
                        >
                            <HeaderSearch searchIndex={searchIndex} examples={brandExamples} enableShortcut={showSearch} />
                        </div>

                        {!token && (
                            <>
                                <Button
                                    variant="header"
                                    size="md"
                                    uppercase={false}
                                    onClick={() => openLogin()}
                                    icon={<FiUser className="text-base text-orange-400" />}
                                    className={HEADER_ACTION}
                                >
                                    Login
                                </Button>
                                <Button
                                    href="/register"
                                    variant="header-cta"
                                    size="md"
                                    uppercase={false}
                                    icon={<FiBriefcase className="text-base" />}
                                    className={HEADER_ACTION}
                                >
                                    Register
                                </Button>
                            </>
                        )}

                        <Button
                            variant="header"
                            size="md"
                            uppercase={false}
                            aria-label={units > 0 ? `Open cart, ${units} item${units === 1 ? "" : "s"}` : "Open cart"}
                            onClick={() => setOrderListOpen(true)}
                            icon={<IoCartOutline className="text-xl" />}
                            className={clsx(HEADER_ACTION, "relative")}
                            badge={
                                units > 0 ? (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold leading-none text-white tabular-nums shadow-md ring-2 ring-[#1a1d23]"
                                    >
                                        {units > 99 ? "99+" : units}
                                    </span>
                                ) : null
                            }
                        >
                            Cart
                        </Button>

                        <Button
                            variant="header"
                            size="md"
                            iconOnly
                            aria-label="Open navigation menu"
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen(true)}
                            icon={<IoMdMenu className="text-2xl" />}
                            className="!w-10 shrink-0"
                        />
                    </div>
                </nav>
            </header>

            <Drawer
                open={menuOpen}
                onClose={closeMenu}
                label="Menu"
                header={<BrandLockup name={settings.companyName} href={null} />}
            >
                <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-5">
                    <section>
                        <SectionLabel>Portal Navigation</SectionLabel>
                        <div className="grid grid-cols-3 gap-2.5">
                            {PORTAL_NAV.map(({ label, path, requireAuth, Icon }) => {
                                const active = pathname === path;
                                return (
                                    <button
                                        key={path}
                                        type="button"
                                        onClick={go(path, requireAuth)}
                                        aria-current={active ? "page" : undefined}
                                        className={clsx(
                                            "flex h-[4.5rem] flex-col justify-between rounded-xl border p-3 text-left transition-colors",
                                            active
                                                ? "border-orange-500/50 bg-orange-500/15 text-[#FF5B26]"
                                                : "border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/20 hover:bg-white/[0.08]"
                                        )}
                                    >
                                        <Icon className="text-xl" />
                                        <span className="text-[10px] font-black uppercase leading-tight tracking-wider">{label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="md:hidden">
                        <SectionLabel>Shopping Cart</SectionLabel>
                        <ListButton
                            onClick={() => setOrderListOpen(true)}
                            icon={<IoCartOutline />}
                            title="Shopping Cart"
                            trailing={units > 0 ? <CartCountBadge units={units} /> : undefined}
                        />
                    </section>

                    <section>
                        <SectionLabel>Trade Services</SectionLabel>
                        <div className="space-y-2.5">
                            {TRADE_SERVICES.map(({ title, path, requireAuth, Icon }) => (
                                <ListButton key={title} onClick={go(path, requireAuth)} icon={<Icon />} title={title} />
                            ))}
                        </div>
                    </section>

                    <section>
                        <SectionLabel>Support</SectionLabel>
                        <div className="space-y-2.5">
                            {expertLink && <ListButton href={expertLink} icon={<FaWhatsapp />} title="Talk to a Tyre Expert" />}
                            {POLICIES.map(({ label, href, Icon }) => (
                                <ListButton key={href} href={href} onClick={closeMenu} icon={<Icon />} title={label} />
                            ))}
                        </div>
                    </section>
                </div>

                <div className="shrink-0 border-t border-white/[0.06] p-4">
                    {token ? (
                        <Button
                            variant="subtle"
                            size="lg"
                            uppercase={false}
                            full
                            icon={<FiLogOut />}
                            onClick={() => {
                                logout();
                                closeMenu();
                            }}
                        >
                            Logout
                        </Button>
                    ) : (
                        <div className="grid grid-cols-2 gap-2.5">
                            <Button variant="subtle" size="lg" uppercase={false} full icon={<FiUser className="text-orange-400" />} onClick={() => openLogin()}>
                                Login
                            </Button>
                            <Button href="/register" variant="primary" size="lg" uppercase={false} full icon={<FiBriefcase />} onClick={closeMenu}>
                                Register
                            </Button>
                        </div>
                    )}
                </div>
            </Drawer>
        </div>
    );
}
