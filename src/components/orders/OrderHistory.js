"use client";

import { useEffect, useState } from "react";
import { FiActivity, FiCheckCircle, FiFileText, FiSearch, FiXCircle } from "react-icons/fi";
import { AuthGateCard } from "@/components/auth";
import { Button, EmptyState, ErrorState, FilterTabs, Input, Pagination, SkeletonCard, StatCard } from "@/components/ui";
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

const SEARCH_DEBOUNCE_MS = 300;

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
        <div className="space-y-4 sm:space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {ORDER_FILTERS.map(({ id, label, Icon, tone }) => (
                    <StatCard
                        key={id}
                        label={label.toUpperCase()}
                        value={stats[id]}
                        Icon={Icon}
                        tone={tone}
                        active={activeTab === id}
                        onClick={() => changeTab(id)}
                        valueClassName="text-2xl sm:text-3xl"
                    />
                ))}
            </div>

            <FilterTabs
                tabs={ORDER_FILTERS.map(({ id, label }) => ({ id, label: label.toUpperCase(), count: stats[id] }))}
                activeTab={activeTab}
                onChange={changeTab}
                right={
                    <div className="w-full md:w-80">
                        <Input
                            pill
                            type="text"
                            leftIcon={<FiSearch className="text-xs" />}
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search order, tyre, tracking #..."
                            className="text-xs"
                        />
                    </div>
                }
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

            <div className="space-y-3.5 sm:space-y-4">
                {orders.map((order) => (
                    <OrderCard key={order._id} order={order} branch={branchOf(order)} />
                ))}
            </div>

            <Pagination variant="simple" page={page} totalPages={totalPages} onPageChange={setPage} label="Order history pagination" />
        </div>
    );
}
