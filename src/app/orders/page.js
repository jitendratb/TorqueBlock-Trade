import { OrderHistory } from "@/components/orders";
import { PageShell } from "@/components/site";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "My Orders | Torque Block Trade",
    description: "Track all your tyre orders, live dispatch status, delivery tracking, and tax invoice history.",
    robots: { index: false, follow: true },
};

export default function OrdersPage() {
    return (
        <PageShell className="relative isolate overflow-hidden bg-[#0B0E17]" breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Orders" }]}>
            {/* Soft colour glows behind the glass cards, so the see-through panels read like the header. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <span className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-orange-500/20 blur-[120px]" />
                <span className="absolute -right-24 top-[28rem] h-[28rem] w-[28rem] rounded-full bg-amber-400/10 blur-[140px]" />
                <span className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-orange-600/10 blur-[120px]" />
            </div>
            <OrderHistory />
        </PageShell>
    );
}
