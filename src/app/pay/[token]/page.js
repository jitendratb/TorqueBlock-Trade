import { CustomOrderCheckout } from "@/components/orders";
import { PageShell } from "@/components/site";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Pay for your order | Torque Block Trade",
    robots: { index: false, follow: false },
};

export default async function PayCustomOrderPage({ params }) {
    const { token } = await params;
    return (
        <PageShell>
            <CustomOrderCheckout token={token} />
        </PageShell>
    );
}
