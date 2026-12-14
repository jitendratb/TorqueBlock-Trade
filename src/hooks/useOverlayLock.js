"use client";

import { useEffect, useEffectEvent } from "react";

// Shared across overlays so a stacked drawer + modal only unlocks the page when the last one closes.
let openOverlays = 0;

/**
 * Locks page scroll while an overlay is open and forwards window keydown events to it.
 * Pass `onEscape` for the usual close-on-Escape, or `onKeyDown` to handle every key.
 */
export function useOverlayLock(active, { onEscape, onKeyDown } = {}) {
    const handleKey = useEffectEvent((e) => {
        if (e.key === "Escape") onEscape?.();
        onKeyDown?.(e);
    });

    useEffect(() => {
        if (!active) return;
        const listener = (e) => handleKey(e);
        openOverlays += 1;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", listener);
        return () => {
            openOverlays -= 1;
            if (openOverlays === 0) document.body.style.overflow = "";
            window.removeEventListener("keydown", listener);
        };
    }, [active]);
}

export default useOverlayLock;
