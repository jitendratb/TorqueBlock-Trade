"use client";

import { forwardRef } from "react";
import clsx from "clsx";
import { FiArrowRight } from "react-icons/fi";

// Text input that shows the rest of a suggestion in grey after the typed text; Tab or → accepts it.
// `className` carries the typography and padding, so the grey text lines up with what was typed.
const GhostInput = forwardRef(function GhostInput({ value, completion, onAccept, onKeyDown, className, wrapperClassName, ...props }, ref) {
    const handleKeyDown = (e) => {
        const atEnd = e.currentTarget.selectionStart === value.length;
        if (completion && (e.key === "Tab" || (e.key === "ArrowRight" && atEnd))) {
            e.preventDefault();
            onAccept();
            return;
        }
        onKeyDown?.(e);
    };

    return (
        <div className={clsx("relative min-w-0 flex-1", wrapperClassName)}>
            <input
                ref={ref}
                value={value}
                aria-autocomplete="both"
                onKeyDown={handleKeyDown}
                className={clsx("w-full", className)}
                {...props}
            />
            {completion && (
                <div aria-hidden="true" className={clsx("pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre", className)}>
                    <span className="invisible">{value}</span>
                    <span className="text-zinc-500">{completion}</span>
                    <button
                        type="button"
                        tabIndex={-1}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={onAccept}
                        className="pointer-events-auto ml-2 flex shrink-0 flex-col items-center rounded-md border border-white/25 px-1.5 py-0.5 text-[8px] font-bold leading-none tracking-wider text-zinc-300 transition-colors hover:border-orange-500 hover:text-orange-500"
                    >
                        TAB
                        <FiArrowRight className="mt-0.5 text-xs" />
                    </button>
                </div>
            )}
        </div>
    );
});

export default GhostInput;
