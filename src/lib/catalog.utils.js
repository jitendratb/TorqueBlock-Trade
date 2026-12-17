export const EMPTY_FILTERS = { query: "", brand: "", category: "" };

export const readFilters = (searchParams) => {
    const get = (key) => (typeof searchParams?.get === "function" ? searchParams.get(key) : searchParams?.[key]);
    return {
        query: String(get("query") || get("q") || get("search") || "").trim(),
        brand: String(get("brand") || "").trim(),
        category: String(get("category") || "").trim(),
    };
};

// Brand names for search placeholders; brands may be plain strings or { name } objects.
export const brandNames = (brands = []) => brands.map((b) => (typeof b === "string" ? b : b?.name)).filter(Boolean);

// Search, brand and category results are the home page's stock list: /?brand=CEAT#stock.
export const stockHref = (filters = {}) => {
    const params = new URLSearchParams();
    const query = String(filters.query ?? "").trim();
    const brand = String(filters.brand ?? "").trim();
    const category = String(filters.category ?? "").trim();

    if (query) params.set("query", query);
    if (brand) params.set("brand", brand);
    if (category) params.set("category", category);

    const qs = params.toString();
    return `/${qs ? `?${qs}` : ""}#stock`;
};

export const scrollToStock = () => document.getElementById("stock")?.scrollIntoView({ behavior: "smooth", block: "start" });

// Shows the stock list for `filters`. On the home page only the address bar changes, so filtering needs no server round trip.
export const openStock = (router, filters) => {
    const href = stockHref(filters);
    if (window.location.pathname !== "/") return router.push(href);
    window.history.replaceState(null, "", href);
    scrollToStock();
};

// Same slugs as www.torqueblock.com (backend services/search/normalizer.js sizeSlug):
// /tyres/ceat-sportrad and /tyres/ceat-sportrad/110-70-zr17.
export const sizeSlug = (size) => String(size || "").toLowerCase().replace(/[\s/]/g, "-");

export const tyreHref = (product, size) => {
    if (!product?.identifier) return null;
    const base = `/tyres/${product.identifier}`;
    return size?.size ? `${base}/${sizeSlug(size.size)}` : base;
};

export const findProduct = (products = [], identifier) => products.find((p) => p.identifier === identifier) || null;

export const findSize = (product, slug) => product?.sizes?.find((s) => sizeSlug(s.size) === slug) || null;

// Sizes typed with or without spaces/dashes match: "110/70r17", "110/70 R17", "90/90-21".
const compact = (text) => text.replace(/[\s-]/g, "");

// Brand and category names from a link match in any case: ?brand=Michelin finds MICHELIN.
export const sameName = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();

// matchedIds: size ids the smart search returned for the query (bike models, typos, size formats);
// a size shows when it matches the typed words or the smart search picked it.
export function filterProducts(products, { query, brand, category }, matchedIds = null) {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return products.reduce((result, product) => {
        if (brand && !sameName(product.brand?.name, brand)) return result;
        if (category && !sameName(product.category?.name, category)) return result;

        const productText = `${product.name} ${product.brand?.name || ""} ${product.category?.name || ""}`.toLowerCase();
        const sizes = words.length
            ? product.sizes.filter((size) => {
                if (matchedIds?.has(size.id)) return true;
                const text = `${productText} ${size.size} ${size.position} ${size.spec}`.toLowerCase();
                return words.every((w) => text.includes(w) || compact(text).includes(compact(w)));
            })
            : product.sizes;

        if (sizes.length) result.push(sizes.length === product.sizes.length ? product : { ...product, sizes });
        return result;
    }, []);
}

// The fields search needs, so the hero search can match tyres without the whole stock payload.
// Image, stock and price are there so a size picked from the results opens its size card (SizeDetailModal).
export const toSearchIndex = (products = []) =>
    products.map((p) => ({
        id: p.id,
        identifier: p.identifier,
        name: p.name,
        image: p.image,
        brand: p.brand ? { id: p.brand.id, name: p.brand.name } : null,
        category: p.category ? { name: p.category.name } : null,
        sizes: p.sizes.map((s) => ({
            id: s.id,
            size: s.size,
            position: s.position,
            spec: s.spec,
            stock: s.stock,
            availability: s.availability,
            tradePrice: s.tradePrice,
        })),
    }));

const normalize = (text) => String(text || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// The tyre page a search lands on: an exact tyre name, or the only tyre (and size) that matches. null -> the home stock list.
export function findSearchTarget(index, query) {
    const typed = normalize(query);
    if (!typed) return null;

    const exact = index.find((p) => [p.name, `${p.brand?.name || ""} ${p.name}`, p.identifier].some((name) => normalize(name) === typed));
    if (exact) return tyreHref(exact);

    const matches = filterProducts(index, { ...EMPTY_FILTERS, query });
    if (matches.length !== 1) return null;
    const [product] = matches;
    return product.sizes.length === 1 && /\d/.test(query) ? tyreHref(product, product.sizes[0]) : tyreHref(product);
}

// Lowest and highest trade price of the given sizes; null when none has a price.
export function tradePriceRange(sizes = [], tradePrices = null) {
    const prices = sizes.map((s) => tradePrices?.[s.id] ?? s.tradePrice).filter((p) => typeof p === "number" && p > 0);
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices), count: prices.length } : null;
}

// "100/90", "100/90-19", "120/70 ZR17", "2.75-18": a size search lists that size across every brand.
const SIZE_QUERY = /\d{2,3}\s*\/\s*\d{1,3}|\d\.\d{2}\s*[-\s]\s*\d{2}/;
export const isSizeQuery = (query) => SIZE_QUERY.test(String(query || ""));

// The size part of a query plus the other words: "ceat 120/70 zr17 rear" -> "120/70 zr17" + ["ceat", "rear"].
// A lone "190" or "190/" counts as a size being typed, matched from the start like the website autocomplete.
const SIZE_PART = /(\d{2,3}\s*\/\s*\d{0,3}|\d\.\d{2})(?:\s*[-\s]?\s*z?r?b?\s*\d{0,2})?/i;
function splitSizeQuery(query) {
    const text = String(query || "").trim();
    const lone = /^\d{2,3}$/.test(text);
    const match = lone ? null : text.match(SIZE_PART);
    if (!lone && !match) return null;
    const size = lone ? text : match[0];
    const words = (lone ? "" : text.replace(size, " ")).toLowerCase().split(/\s+/).filter(Boolean);
    return { size, words, prefix: lone || !isSizeQuery(size) };
}

const LOOSE_CHAR = /[\s-]/;

// First candidate that continues what was typed, ignoring case, spaces and dashes ("100/80 1" -> "100/80-12").
export function inlineCompletion(typed, candidates) {
    if (!typed.trim()) return null;
    for (const candidate of candidates) {
        if (!candidate) continue;
        let i = 0;
        let j = 0;
        while (j < typed.length && i < candidate.length) {
            if (candidate[i].toLowerCase() === typed[j].toLowerCase()) {
                i += 1;
                j += 1;
            } else if (LOOSE_CHAR.test(candidate[i])) i += 1;
            else if (LOOSE_CHAR.test(typed[j])) j += 1;
            else break;
        }
        if (j === typed.length && i < candidate.length) return { text: candidate, rest: candidate.slice(i) };
    }
    return null;
}

export const sizeKey = (text) => String(text || "").toLowerCase().replace(/[\s\-zrb]/g, "");

export function sizeMatches(index, query, limit = 60) {
    const parsed = splitSizeQuery(query);
    if (!parsed) return [];
    const typed = sizeKey(parsed.size);
    const fits = (key) => (parsed.prefix ? key.startsWith(typed) : key.includes(typed));
    return index
        .flatMap((p) => {
            const brand = p.brand?.name || "";
            const name = brand && !p.name.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${p.name}` : p.name;
            const productText = `${name} ${p.category?.name || ""}`.toLowerCase();
            return p.sizes
                .filter((s) => fits(sizeKey(s.size)))
                .filter((s) => parsed.words.every((w) => `${productText} ${s.position || ""} ${s.spec || ""}`.toLowerCase().includes(w)))
                .map((s) => ({
                    id: s.id,
                    name,
                    size: s.size,
                    detail: [s.spec, s.position && `${s.position} Tyre`].filter(Boolean).join(" "),
                    isTube: /tube/i.test(p.category?.name || ""),
                    path: tyreHref(p, s),
                }));
        })
        .sort((a, b) => a.size.localeCompare(b.size, undefined, { numeric: true }) || a.name.localeCompare(b.name))
        .slice(0, limit);
}

// Suggestions from the trade stock itself, used when the smart search can't be reached.
export function localSuggestions(index, query, limit = 8) {
    const matches = filterProducts(index, { ...EMPTY_FILTERS, query });
    const products = matches.slice(0, 4).map((p) => ({ type: "product", id: p.id, text: p.name, query: p.name, path: tyreHref(p) }));
    const sizes = /\d/.test(query) ? matches.flatMap((p) => p.sizes.map((s) => ({ type: "size", id: s.id, text: `${p.name} ${s.size}`, query: s.size, path: tyreHref(p, s) }))) : [];
    return [...products, ...sizes].slice(0, limit);
}

// Construction from the letters in a size ("120/70 ZR 17" → ZR radial). `fallback` when no letter matches.
function constructionFrom(text, fallback) {
    const upper = String(text || "").toUpperCase();
    if (upper.includes("ZR")) return "Radial (ZR High Speed)";
    if (upper.includes("R")) return "Radial (R)";
    if (upper.includes("B")) return "Bias-Belted (B)";
    return fallback;
}

/**
 * Parses a tyre size string into structured technical specifications.
 * Supports metric formats (e.g. "120/70 ZR 17", "140/70-17", "90/90-21")
 * and imperial formats (e.g. "3.00-18").
 * If a backend size object is supplied, its structured database fields take precedence.
 */
export function parseTyreSize(rawSize = "", spec = "", sizeObj = null) {
    const str = String(rawSize || "").trim();
    const rawSpec = String(spec || "").trim();

    // 1. Check if backend database object already provides parsed dimensions
    if (sizeObj && typeof sizeObj === "object") {
        const bWidth = sizeObj.width ? `${sizeObj.width} mm` : "";
        const bAspect = sizeObj.aspectRatio ? `${sizeObj.aspectRatio}%` : "";
        const bRim = sizeObj.rimDiameter ? `${sizeObj.rimDiameter}"` : (sizeObj.rimSize ? `${sizeObj.rimSize}"` : "");
        const bTube = Array.isArray(sizeObj.tubeType) && sizeObj.tubeType.length > 0 ? sizeObj.tubeType.join(" / ") : (sizeObj.tubeType || "");
        const bLoadSpeed = [sizeObj.loadIndex, sizeObj.speedIndex].filter(Boolean).join("");

        if (bWidth || bAspect || bRim) {
            const bConstr = constructionFrom(str, sizeObj.compoundTechnology || "Radial");

            return {
                width: bWidth || "Standard",
                aspect: bAspect || "Standard",
                rim: bRim || "Standard",
                construction: bConstr,
                tubeType: bTube || "Tubeless (TL)",
                loadSpeed: bLoadSpeed || rawSpec || "Standard",
            };
        }
    }

    let width = "";
    let aspect = "";
    let rim = "";
    let construction = "Radial";

    // Standard metric motorcycle tyre: e.g. 120/70 ZR 17, 140/70-17, 90/90 - 21
    const metricMatch = str.match(/^(\d{2,3})\s*[\/xX]\s*(\d{2,3})\s*([A-Za-z\s\-]+)?\s*(\d{2})/);
    if (metricMatch) {
        width = `${metricMatch[1]} mm`;
        aspect = `${metricMatch[2]}%`;
        rim = `${metricMatch[4]}"`;
        construction = constructionFrom(metricMatch[3], "Bias-Ply / Cross-Ply");
    } else {
        // Imperial/inch sizing e.g. 3.00-18 or 2.75-17
        const inchMatch = str.match(/^(\d(?:\.\d{1,2})?)\s*[-xX]\s*(\d{1,2})/);
        if (inchMatch) {
            width = `${inchMatch[1]} inch`;
            aspect = "100% (Square Profile)";
            rim = `${inchMatch[2]}"`;
            construction = "Bias-Ply";
        }
    }

    // Determine Tube Type (TL vs TT)
    const combined = `${str} ${rawSpec}`.toUpperCase();
    let tubeType = "Tubeless (TL)";
    if (combined.includes("TT") && !combined.includes("TL")) {
        tubeType = "Tube Type (TT)";
    } else if (combined.includes("TT/TL") || combined.includes("TL/TT")) {
        tubeType = "Tubeless / Tube Compatible";
    } else if (combined.includes("TL") || combined.includes("TUBELESS")) {
        tubeType = "Tubeless (TL)";
    }

    // Extract Load & Speed Index from spec or size (e.g. "54W", "58W", "69H", "73W")
    const loadSpeedMatch = rawSpec.match(/(\d{2,3}[A-Z])/i) || str.match(/(\d{2,3}[A-Z])/i);
    const loadSpeed = loadSpeedMatch ? loadSpeedMatch[1].toUpperCase() : (rawSpec || "Standard");

    return {
        width: width || "Standard",
        aspect: aspect || "Standard",
        rim: rim || "Standard",
        construction,
        tubeType,
        loadSpeed,
    };
}

/**
 * Extracts and formats multi-paragraph product overview, highlights, and technical details.
 * Prioritizes backend intent data (familyData) from MongoDB /intent/:identifier API.
 * Contains zero hardcoded paragraphs.
 */
export function buildProductParagraphs(product, familyData) {
    const paragraphs = [];

    // Pure description only (from familyData.description or product.description)
    const rawDesc = familyData?.description || product?.description || "";
    if (typeof rawDesc === "string" && rawDesc.trim()) {
        const parts = rawDesc
            .split(/\n{2,}|\r\n\r\n|\n/)
            .map((p) => p.trim())
            .filter((p) => p.length > 0);
        if (parts.length > 0) {
            paragraphs.push(...parts);
        } else {
            paragraphs.push(rawDesc.trim());
        }
    }

    return paragraphs;
}
