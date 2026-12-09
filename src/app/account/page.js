import { AccountView } from "@/components/account";
import { PageShell } from "@/components/site";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "My Account | Torque Block Trade",
    description: "Manage your business profile, credit line, branches and sales team.",
    robots: { index: false, follow: true },
};

export default function AccountPage() {
    return (
        <PageShell className="bg-[#0B0E17]" breadcrumbVariant="subtle" breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Business Account" }]}>
            <AccountView />
        </PageShell>
    );
}
