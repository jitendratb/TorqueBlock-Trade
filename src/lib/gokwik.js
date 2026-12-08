"use client";

const GOKWIK_SCRIPTS = {
    production: "https://pdp.gokwik.co/v4/build/gokwik.js",
    sandbox: "https://sandbox.pdp.gokwik.co/v4/build/gokwik.js",
};

const TIMEOUT_MS = 10000;
const ATTR_STORAGE_KEY = "tb_trade_gokwik_attr";

let loadingUrl = null;
let loadingPromise = null;
let listenersBound = false;
let activeSession = null;

export function getAttribution() {
    if (typeof window === "undefined") return { origin_referrer: "", landing_page: "", ad_source: "" };
    try {
        const cached = sessionStorage.getItem(ATTR_STORAGE_KEY);
        if (cached) return JSON.parse(cached);
    } catch {
        // Ignore storage errors
    }

    const utms = [...new URLSearchParams(window.location.search)].filter(([key]) => key.startsWith("utm_"));
    const data = {
        origin_referrer: document.referrer || "",
        landing_page: window.location.href,
        ad_source: utms.length ? `?${utms.map(([k, v]) => `${k}=${v}`).join("&")}` : "",
    };

    try {
        sessionStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage errors
    }
    return data;
}

function bindSdkListeners() {
    if (listenersBound || typeof window === "undefined" || !window.gokwikSdk?.on) return;
    listenersBound = true;

    window.gokwikSdk.on("order-complete", () => {
        const session = activeSession;
        activeSession = null;
        session?.onComplete?.();
    });

    window.gokwikSdk.on("checkout-initiation-failure", () => {
        const session = activeSession;
        activeSession = null;
        session?.onFailure?.();
    });

    // Keeps the session: "order-complete" can still arrive after the popup closes.
    window.gokwikSdk.on("checkout-close", () => activeSession?.onClose?.());
}

// Loads the GoKwik v4 checkout SDK matching the environment returned by /gokwik/checkout.
export function loadGokwikScript(environment = "sandbox") {
    if (typeof window === "undefined") return Promise.resolve(false);
    if (window.gokwikSdk) return Promise.resolve(true);

    const src = GOKWIK_SCRIPTS[environment === "production" ? "production" : "sandbox"];
    if (loadingPromise && loadingUrl === src) return loadingPromise;

    loadingUrl = src;
    loadingPromise = new Promise((resolve) => {
        const done = (ok) => {
            clearInterval(poll);
            clearTimeout(timer);
            if (!ok) console.warn("[GoKwik] SDK could not be loaded.");
            resolve(ok);
        };

        const existing = document.querySelector(`script[src="${src}"]`);
        const script = existing || document.createElement("script");

        script.addEventListener("load", () => done(Boolean(window.gokwikSdk)), { once: true });
        script.addEventListener("error", () => {
            script.remove();
            done(false);
        }, { once: true });

        if (!existing) {
            script.src = src;
            script.defer = true;
            document.body.appendChild(script);
        }

        const poll = setInterval(() => window.gokwikSdk && done(true), 100);
        const timer = setTimeout(() => done(Boolean(window.gokwikSdk)), TIMEOUT_MS);
    }).then((ok) => {
        if (!ok) {
            loadingPromise = null;
            loadingUrl = null;
        }
        return ok;
    });

    return loadingPromise;
}

export function closeGokwikCheckout() {
    activeSession = null;
    if (typeof window !== "undefined") {
        window.gokwikSdk?.close?.();
    }
}

export function openGokwikCheckout({ mid, environment = "sandbox", merchantCheckoutId, phoneNumber = "", onComplete, onFailure, onClose, }) {
    if (typeof window === "undefined" || !window.gokwikSdk) return false;

    bindSdkListeners();
    activeSession = { onComplete, onFailure, onClose };

    const attr = getAttribution();
    window.gokwikSdk.initCheckout({
        environment,
        type: "merchantInfo",
        mid,
        ...(phoneNumber && { phoneNumber }),
        merchantParams: { merchantCheckoutId },
        origin_referrer: attr.origin_referrer || "",
        landing_page: attr.landing_page || window.location.href,
        ...(attr.ad_source && { ad_source: attr.ad_source }),
        nativeCheckoutUrl: `${window.location.origin}/cart`,
    });

    return true;
}

