"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { FiActivity, FiCheckCircle, FiFileText, FiSearch, FiXCircle } from "react-icons/fi";
import { AuthGateCard } from "@/components/auth";
import { Button, EmptyState, ErrorState, Input, Pagination, SkeletonCard } from "@/components/ui";
import { useIsMounted } from "@/hooks/useIsMounted";
import { fetchOrders } from "@/services/OrderService";
import { useAccountStore } from "@/store/accountStore";
import { useAuthStore } from "@/store/authStore";
import OrderCard from "./OrderCard";

// Filter groups: drive both the stat cards and the filter tabs.
const ORDER_FILTERS = [
    { id: "all", label: "All Orders", Icon: FiFileText, tone: "orange" },
    { id: "pending", label: "Pending", Icon: FiActivity, tone: "sky" },
    { id: "confirmed", label: "Confirmed", Icon: FiCheckCircle, tone: "emerald" },
    { id: "cancelled", label: "Cancelled", Icon: FiXCircle, tone: "rose" },
];

// Per-filter colours for the active tile and its icon.
const TONE = {
    orange: { icon: "bg-orange-500/15 text-orange-500", active: "border-orange-500/60 bg-orange-500/15" },
    sky: { icon: "bg-sky-500/15 text-sky-400", active: "border-sky-400/60 bg-sky-500/15" },
    emerald: { icon: "bg-emerald-500/15 text-emerald-400", active: "border-emerald-400/60 bg-emerald-500/15" },
    rose: { icon: "bg-rose-500/15 text-rose-400", active: "border-rose-400/60 bg-rose-500/15" },
};

const SEARCH_DEBOUNCE_MS = 300;

// Page heading, search and the four status filters in one glass panel.
function OrdersToolbar({ stats, activeTab, onTab, search, onSearch }) {
    return (
        <section className="rounded-2xl border border-white/20 bg-white/10 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-md sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-lg font-black text-white sm:text-xl">My Orders</h1>
                    <p className="text-xs text-zinc-400">Track your trade orders, payments and deliveries.</p>
                </div>
                <div className="w-full sm:w-72">
                    <Input
                        pill
                        type="search"
                        aria-label="Search orders"
                        leftIcon={<FiSearch className="text-xs" />}
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                        placeholder="Search order, tyre, tracking #..."
                        className="text-xs"
                    />
                </div>
            </div>

            <div role="tablist" aria-label="Filter orders by status" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ORDER_FILTERS.map(({ id, label, Icon, tone }) => {
                    const active = activeTab === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onTab(id)}
                            className={clsx(
                                "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors",
                                active ? TONE[tone].active : "border-white/10 bg-black/15 hover:border-white/25 hover:bg-white/[0.06]"
                            )}
                        >
                            <span aria-hidden="true" className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", TONE[tone].icon)}>
                                <Icon size={15} />
                            </span>
                            <span className="min-w-0 leading-tight">
                                <span className="block text-lg font-black text-white">{stats[id]}</span>
                                <span className={clsx("block truncate text-[11px] font-bold", active ? "text-white" : "text-zinc-400")}>{label}</span>
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

// Backend status counts → the four filter groups (delivered counts as confirmed in "all").
function toStats(statusStats) {
    const { pending = 0, confirmed = 0, delivered = 0, cancelled = 0 } = statusStats?.[0] || {};
    return { all: pending + confirmed + delivered + cancelled, pending, confirmed, cancelled };
}

export default function OrderHistory() {
    const isMounted = useIsMounted();
    const token = useAuthStore((s) => s.token);
    const branches = useAccountStore((s) => s.account?.branches);
    const loadAccount = useAccountStore((s) => s.loadAccount);

    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [state, setState] = useState({
        status: "idle",
        orders: [],
        stats: { all: 0, pending: 0, confirmed: 0, cancelled: 0 },
        page: 1,
        totalPages: 1,
        error: "",
    });

    const setPage = (page) => setState((s) => ({ ...s, page }));
    const branchOf = (order) => branches?.find((b) => String(b.id) === String(order.tradeBranch));

    const changeTab = (tabId) => {
        setActiveTab(tabId);
        setPage(1);
    };

    useEffect(() => {
        if (token) loadAccount();
    }, [token, loadAccount]);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState((s) => ({ ...s, status: "loading" }));

        const timer = setTimeout(
            () => {
                fetchOrders({ page: state.page, status: activeTab === "all" ? undefined : activeTab, search: searchQuery })
                    .then((res) => {
                        if (cancelled) return;
                        setState((s) => ({
                            ...s,
                            status: "ready",
                            orders: res.orders || [],
                            stats: toStats(res.statusStats),
                            totalPages: res.pagination?.totalPages || 1,
                        }));
                    })
                    .catch((err) => {
                        if (cancelled) return;
                        setState((s) => ({ ...s, status: "error", error: err.message || "Failed to load orders" }));
                    });
            },
            searchQuery ? SEARCH_DEBOUNCE_MS : 0
        );

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [token, state.page, activeTab, searchQuery, refreshKey]);

    if (!isMounted) return <SkeletonCard count={3} />;

    if (!token) {
        return (
            <AuthGateCard
                icon={<FiFileText className="text-2xl" />}
                title="Trade Order Portal"
                description="Log in with your registered trade phone number to view live order tracking, proforma invoices, and dispatch status."
            />
        );
    }

    const { stats, orders, totalPages, page, status } = state;

    return (
        <div className="space-y-3 sm:space-y-4">
            <OrdersToolbar
                stats={stats}
                activeTab={activeTab}
                onTab={changeTab}
                search={searchQuery}
                onSearch={(value) => {
                    setSearchQuery(value);
                    setPage(1);
                }}
            />

            {status === "error" && (
                <ErrorState title="Failed to Load Orders" error={state.error} onRetry={() => setRefreshKey((k) => k + 1)} />
            )}

            {status === "loading" && !orders.length && <SkeletonCard count={3} />}

            {status === "ready" && !orders.length && (
                <EmptyState
                    title="No Orders Found"
                    description={searchQuery ? "Try searching with a different term." : "You have not placed any orders matching this filter."}
                    actionText="Check Stock"
                    href="/#stock"
                    secondaryAction={
                        searchQuery && (
                            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
                                Clear Search
                            </Button>
                        )
                    }
                />
            )}

            <div className="space-y-3">
                {orders.map((order) => (
                    <OrderCard key={order._id} order={order} branch={branchOf(order)} />
                ))}
            </div>

            <Pagination variant="simple" page={page} totalPages={totalPages} onPageChange={setPage} label="Order history pagination" />
        </div>
    );
}
