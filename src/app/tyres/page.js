import { connection } from "next/server";
import { TyresByCategory } from "@/components/catalog";
import { PageShell } from "@/components/site";
import { getSettings } from "@/constants/site";
import { getStock } from "@/services/CatalogService";

export async function generateMetadata() {
    const url = `${getSettings().siteUrl}/tyres`;
    const title = "Motorcycle Tyres by Category | Torque Block Trade";
    const description =
        "Explore genuine motorcycle & superbike tyres organised by riding category — Super Sport, Sport Touring, Dual Sport, Cruiser, Off-Roading & Racing Slicks with live trade stock.";

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            title,
            description,
            url,
            type: "website",
        },
    };
}

export default async function TyresPage() {
    await connection();
    const stock = await getStock();

    return (
        <PageShell>
            <TyresByCategory stock={stock} />
        </PageShell>
    );
}

