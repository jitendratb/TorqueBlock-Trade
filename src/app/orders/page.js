import { OrderHistory } from "@/components/orders";
import { PageShell } from "@/components/site";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "My Orders | Torque Block Trade",
    description:
        "Track all your tyre orders, live dispatch status, delivery tracking, and tax invoice history.",
    robots: { index: false, follow: true },
};

export default function OrdersPage() {
    return (
        <PageShell className="bg-[#0B0E17]" breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Orders" }]}>
            <OrderHistory />
        </PageShell>
    );
}
