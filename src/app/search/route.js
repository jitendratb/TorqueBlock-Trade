import { NextResponse } from "next/server";
import { readFilters, stockHref } from "@/lib/catalog.utils";

// Search results now show on the home page; old /search?brand=… links land there with the same filters.
export function GET(request) {
    return NextResponse.redirect(new URL(stockHref(readFilters(request.nextUrl.searchParams)), request.url));
}
