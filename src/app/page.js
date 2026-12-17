import { Suspense } from "react";
import { connection } from "next/server";
import { GoogleReviews, StockHero, StockList } from "@/components/catalog";
import { getSettings } from "@/constants/site";
import { toSearchIndex } from "@/lib/catalog.utils";
import { getHeroImages } from "@/lib/heroImages";
import { getStock } from "@/services/CatalogService";
import { getGoogleReviews } from "@/services/ReviewService";

// Search and brand filters (/?brand=CEAT) are views of this page, not pages of their own.
export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
    await connection();
    const [stock, googleReviews] = await Promise.all([getStock(), getGoogleReviews()]);
    const settings = getSettings();
    const googleRating = { rating: googleReviews.rating, count: googleReviews.count };

    return (
        <main className="bg-[#0B0F19]">
            <StockHero
                heroImages={getHeroImages()}
                companyName={settings.companyName}
                brands={stock.brands}
                searchIndex={toSearchIndex(stock.products)}
                googleRating={googleRating}
            />
            <section id="stock" className="scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <Suspense fallback={<div className="min-h-[400px]" />}>
                    <StockList stock={stock} />
                </Suspense>
            </section>
            <GoogleReviews data={googleReviews} />
        </main>
    );
}
