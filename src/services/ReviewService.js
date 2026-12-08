import { cache } from "react";

// The website's Trustindex widget, synced from our Google listing. Our own /reviews API only holds product reviews.
const WIDGET_ID = "1ced8246880d851ac056a341c19";
const WIDGET_URL = `https://cdn.trustindex.io/widgets/${WIDGET_ID.slice(0, 2)}/${WIDGET_ID}/content.html`;

class ReviewService {
    // Live Google rating and review count, refreshed hourly; null when unavailable so the hero hides the rating.
    static getGoogleRating = cache(async () => {
        try {
            const res = await fetch(WIDGET_URL, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) });
            if (!res.ok) return null;
            const html = await res.text();
            const rating = Number(html.match(/class="ti-header-rating">\s*([\d.]+)/)?.[1]);
            const count = Number(html.match(/class="ti-header-rating-reviews">\s*([\d,]+)/)?.[1]?.replace(/,/g, ""));
            return rating > 0 && rating <= 5 && count > 0 ? { rating, count } : null;
        } catch (error) {
            console.warn("[reviews] Google rating unavailable:", error.message);
            return null;
        }
    });
}

export default ReviewService;
export const { getGoogleRating } = ReviewService;
