import { cache } from "react";

// Live Google rating & reviews from the website's Trustindex widget (our own /reviews API only holds product reviews).
// Defaulting to the public widget ID ensures production always shows Google reviews even if env vars are unset.
const DEFAULT_WIDGET_ID = "1ced8246880d851ac056a341c19";
const DEFAULT_PLACE_URL = "https://www.google.com/maps/search/?api=1&query=Google&query_place_id=ChIJJSgQzlojrjsRvpaorZN8X5I";
const FALLBACK_GOOGLE_RATING = { rating: 4.9, count: 2485 };

const ratingApiUrl = () => (process.env.GOOGLE_RATING_API_URL || "").trim();

const widgetUrl = () => {
    const id = (process.env.TRUSTINDEX_WIDGET_ID || process.env.NEXT_PUBLIC_TRUSTINDEX_WIDGET_ID || DEFAULT_WIDGET_ID).trim();
    return `https://cdn.trustindex.io/widgets/${id.slice(0, 2)}/${id}/content.html`;
};

const NAMED_ENTITIES = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
};

function decodeHtml(value = "") {
    return value
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
        .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
        .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
        .replace(/\s+/g, " ")
        .trim();
}

function parseRating(html) {
    const rating = Number(html.match(/class="ti-header-rating">\s*([\d.]+)/)?.[1]);
    const count = Number(html.match(/class="ti-header-rating-reviews">\s*([\d,]+)/)?.[1]?.replace(/,/g, ""));
    return rating > 0 && rating <= 5 && count > 0 ? { rating, count } : null;
}

function parseReviews(html) {
    const blocks = html.split(/<div class="ti-review-item\b/).slice(1);
    const placeMatch = html.match(/data-platform-page-url="([^"]+)"/);
    const placeUrl = placeMatch ? decodeHtml(placeMatch[1]) : DEFAULT_PLACE_URL;

    const reviews = blocks
        .map((block, index) => {
            const rating = Number(block.match(/data-rating="([\d.]+)"/)?.[1]) || 5;
            const author = decodeHtml(block.match(/class="ti-name">([\s\S]*?)<\/div>/)?.[1] || "");
            const date = decodeHtml(block.match(/class="ti-date">([\s\S]*?)<\/div>/)?.[1] || "");
            const avatar = block.match(/class="ti-profile-img">[\s\S]*?<img[^>]+src="([^"]+)"/)?.[1] || "";
            const textMatch = block.match(/<!-- R-CONTENT -->([\s\S]*?)<!-- R-CONTENT -->/);
            const text = decodeHtml(textMatch?.[1] || block.match(/ti-review-content">([\s\S]*?)<\/div>/)?.[1] || "");
            return {
                id: `${author || "reviewer"}-${index}`,
                author: author || "Google Reviewer",
                date,
                avatar,
                rating,
                text,
            };
        })
        .filter((review) => review.text.length > 0);

    return { placeUrl, reviews };
}

async function fetchFromRatingApi() {
    const url = ratingApiUrl();
    if (!url) return null;
    try {
        const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
        if (!res.ok) return null;
        const data = await res.json();
        const rating = Number(data?.rating);
        const count = Number(data?.reviewCount ?? data?.count);
        if (!(rating > 0 && rating <= 5 && count > 0)) return null;
        return { rating, count };
    } catch {
        return null;
    }
}

export const getGoogleReviews = cache(async () => {
    try {
        const res = await fetch(widgetUrl(), { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error(`Trustindex responded ${res.status}`);
        const html = await res.text();
        const summary = parseRating(html);
        if (!summary) throw new Error("Trustindex widget markup changed");
        const { placeUrl, reviews } = parseReviews(html);
        return { ...summary, placeUrl, reviews };
    } catch (error) {
        console.warn("[reviews] Live Google reviews unavailable, falling back:", error.message);
        const apiSummary = await fetchFromRatingApi();
        return { ...(apiSummary || FALLBACK_GOOGLE_RATING), placeUrl: DEFAULT_PLACE_URL, reviews: [] };
    }
});

class ReviewService {
    // { rating, count }, refreshed hourly with fallback so production never hides the Google rating.
    static getGoogleRating = cache(async () => {
        const { rating, count } = await getGoogleReviews();
        return { rating, count };
    });
}

export default ReviewService;
export const { getGoogleRating } = ReviewService;
