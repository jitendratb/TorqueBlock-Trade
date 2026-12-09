import clsx from "clsx";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Button from "./Button";

// Tailwind needs literal class names, so each inset is spelled out.
const INSET = {
    0: ["left-0", "right-0"],
    1: ["left-1", "right-1"],
    2: ["left-2", "right-2"],
    3: ["left-3", "right-3"],
};

/**
 * Previous / next buttons centred on the sides of an image carousel. Leave out a handler to hide that arrow.
 * `className` is added to both buttons (e.g. show-on-hover rules).
 */
export default function CarouselArrows({ onPrev, onNext, label = "image", variant = "overlay", size = "xs", iconSize, inset = 1, className }) {
    const [left, right] = INSET[inset] || INSET[1];
    const arrow = (side, onClick, Icon, text) =>
        onClick && (
            <Button
                variant={variant}
                size={size}
                iconOnly
                pill
                onClick={onClick}
                aria-label={`${text} ${label}`}
                icon={<Icon size={iconSize} />}
                className={clsx("absolute top-1/2 z-10 -translate-y-1/2", side, className)}
            />
        );

    return (
        <>
            {arrow(left, onPrev, FiChevronLeft, "Previous")}
            {arrow(right, onNext, FiChevronRight, "Next")}
        </>
    );
}
