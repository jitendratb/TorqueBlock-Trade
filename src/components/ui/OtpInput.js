"use client";

import clsx from "clsx";
import { digitsOnly } from "@/lib/validation";

// One real input over drawn boxes, so paste, SMS autofill and backspace work natively.
export default function OtpInput({ id, value, onChange, length = 6, error, disabled }) {
    const moveCaretToEnd = (e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length);

    return (
        <div className="group relative mx-auto w-fit">
            <div aria-hidden="true" className={clsx("flex justify-center", length > 4 ? "gap-1 min-[400px]:gap-1.5 sm:gap-2.5" : "gap-3")}>
                {Array.from({ length }, (_, i) => (
                    <span
                        key={i}
                        className={clsx(
                            "flex items-center justify-center rounded-lg border bg-white/[0.02] text-lg font-bold text-white transition-colors duration-300",
                            length > 4 ? "h-11 w-9 min-[400px]:w-10 sm:h-12 sm:w-12" : "h-12 w-12 md:h-14 md:w-14",
                            error ? "border-red-500/50" : "border-white/15 group-hover:border-white/30",
                            i === Math.min(value.length, length - 1) && "group-focus-within:!border-orange-500"
                        )}
                    >
                        {value[i] || ""}
                    </span>
                ))}
            </div>
            <input
                id={id}
                autoFocus
                type="tel"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={value}
                disabled={disabled}
                aria-invalid={Boolean(error)}
                onChange={(e) => onChange(digitsOnly(e.target.value).slice(0, length))}
                onFocus={moveCaretToEnd}
                onClick={moveCaretToEnd}
                className="absolute inset-0 h-full w-full cursor-text text-base opacity-0"
            />
        </div>
    );
}
