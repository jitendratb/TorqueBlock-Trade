"use client";

import { useEffect, useRef } from "react";
import { loadKwikpass } from "@/lib/kwikpass";

// GoKwik draws its one-tap button in this container, only for shoppers it already recognises.
export default function KwikpassButton({ onToken, onFail }) {
    const handlers = useRef({ onToken, onFail });

    useEffect(() => {
        handlers.current = { onToken, onFail };
    }, [onToken, onFail]);

    useEffect(() => {
        let active = true;
        const draw = () => loadKwikpass().then((sdk) => active && sdk?.handleKpSSOButton?.());
        const handleLogin = (e) => {
            if (e.detail?.kpToken) return handlers.current.onToken(e.detail.kpToken);
            handlers.current.onFail();
            draw();
        };
        window.addEventListener("kwikpass-sso", handleLogin);
        draw();
        return () => {
            active = false;
            window.removeEventListener("kwikpass-sso", handleLogin);
        };
    }, []);

    return <div id="kwikpass-sso-container" className="mt-4 empty:hidden" />;
}
