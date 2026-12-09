import { cache } from "react";

// Live Google rating from the main website's API (torqueblock.com/api/trustindex), which reads our Trustindex widget.
// Our own /reviews API only holds product reviews. Read on the server at request time, so no rebuild is needed.
const ratingApiUrl = () => (process.env.GOOGLE_RATING_API_URL || "").trim();

class ReviewService {
    // { rating, count }, refreshed hourly; null when unavailable so the hero hides the rating.
    static getGoogleRating = cache(async () => {
        const url = ratingApiUrl();
        if (!url) {
            console.warn("[reviews] GOOGLE_RATING_API_URL is not set in .env; Google rating hidden.");
            return null;
        }
        try {
            const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
            if (!res.ok) throw new Error(`responded ${res.status}`);
            const data = await res.json();
            const rating = Number(data?.rating);
            const count = Number(data?.reviewCount);
            if (!(rating > 0 && rating <= 5 && count > 0)) throw new Error("unexpected response");
            return { rating, count };
        } catch (error) {
            console.warn("[reviews] Google rating unavailable:", error.message);
            return null;
        }
    });
}

export default ReviewService;
export const { getGoogleRating } = ReviewService;
