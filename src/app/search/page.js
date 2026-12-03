import { Suspense } from "react";
import { connection } from "next/server";
import SearchHero from "@/components/catalog/SearchHero";
import StockList from "@/components/catalog/StockList";
import { getStock } from "@/services/CatalogService";
import { readFilters, toSearchIndex } from "@/lib/catalog.utils";
import { getHeroImages } from "@/lib/heroImages";

export async function generateMetadata({ searchParams }) {
  const { query, brand, category } = readFilters(new URLSearchParams(await searchParams));
  const label = [brand, category, query && `"${query}"`].filter(Boolean).join(" ");
  return {
    title: label ? `${label} | Trade Search` : "Search Trade Stock | Torque Block",
    description: "Search motorcycle tyres by vehicle model, brand, pattern, or tyre size with live trade stock and wholesale pricing.",
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage() {
  await connection();
  const stock = await getStock();
  const products = stock.products || [];

  return (
    <main className="bg-[#0B0F19]">
      <SearchHero
        backdrop={getHeroImages()[0]}
        searchIndex={toSearchIndex(products)}
        brands={stock.brands || []}
      />

      <div className="pb-20">
        <section id="stock" className="scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
          <Suspense fallback={<div className="min-h-[400px]" />}>
            <StockList stock={stock} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
