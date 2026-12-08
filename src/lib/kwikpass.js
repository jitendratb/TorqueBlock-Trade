"use client";

import { ApiError, baseURL } from "@/api";

// Must match the GoKwik account the API behind baseURL uses, or it cannot read the login token.
const CONFIG = baseURL.startsWith("https://api.torqueblock.com/")
    ? { environment: "production", mid: "19sm81lc2jnv", host: "https://pdp.gokwik.co" }
    : { environment: "sandbox", mid: "196v4kx6frcy", host: "https://sandbox.pdp.gokwik.co" };

const LOAD_TIMEOUT_MS = 10000;
const UNAVAILABLE = "GoKwik Pass is unavailable right now. Please try again or use the WhatsApp OTP.";

let loading = null;

const getSdk = () => (window.__KP_LOGIN_SDK_INSTANCE__?.kpSendOTP ? window.__KP_LOGIN_SDK_INSTANCE__ : null);

export function loadKwikpass() {
    loading ??= new Promise((resolve) => {
        window.merchantInfo = {
            ...window.merchantInfo,
            mid: CONFIG.mid,
            environment: CONFIG.environment,
            type: "merchantInfo",
            integrationType: "CUSTOM_HEADLESS",
        };
        // GoKwik's script replaces this stub and sends the events queued in kpqueue.
        window.__KP_LOGIN_SDK_INSTANCE__ ??= {};
        window.__KP_LOGIN_SDK_INSTANCE__.logEvents ??= (event) => { (window.kpqueue ??= []).push(event) };

        // GoKwik's sandbox build has no URL for its analytics script and loads "/undefined"; this marker makes it skip that.
        if (CONFIG.environment === "sandbox") {
            const marker = document.createElement("script");
            marker.type = "text/plain";
            marker.dataset.gokwikSdk = "1";
            document.head.appendChild(marker);
        }

        const script = document.createElement("script");
        script.src = `${CONFIG.host}/kwikpass/plugin/build/kp-custom-merchant.js`;
        script.defer = true;
        script.onload = script.onerror = () => resolve(getSdk());
        setTimeout(() => resolve(getSdk()), LOAD_TIMEOUT_MS);
        document.body.appendChild(script);
    });
    return loading;
}

async function callSdk(method, argument, fallback) {
    const sdk = (await loadKwikpass()) || getSdk();
    if (!sdk) throw new ApiError(UNAVAILABLE, 503);
    const res = await sdk[method](argument);
    if (res?.status !== 200) throw new ApiError(res?.message || fallback, res?.status || 502);
    return res;
}

export const sendKwikpassOtp = (phone) => callSdk("kpSendOTP", phone, "Failed to send OTP.");

export async function verifyKwikpassOtp(phone, otp) {
    const message = "Invalid or expired OTP. Please try again.";
    const res = await callSdk("kpVerifyOTP", { phone, otp: Number(otp) }, message);
    const kpToken = res.body?.data?.kpToken;
    if (!kpToken) throw new ApiError(res.message || message, 401);
    return kpToken;
}

export const logoutKwikpass = () => {
    if (typeof window !== "undefined") window.__KP_LOGIN_SDK_INSTANCE__?.handleKPLogout?.();
};
