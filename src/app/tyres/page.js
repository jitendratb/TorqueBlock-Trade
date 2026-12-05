import { connection } from "next/server";
import TyresByCategory from "@/components/catalog/TyresByCategory";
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
        <main className="min-h-[calc(100dvh-120px)] bg-[#0B0F19] pt-24 sm:pt-28 pb-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <TyresByCategory stock={stock} />
            </div>
        </main>
    );
}

