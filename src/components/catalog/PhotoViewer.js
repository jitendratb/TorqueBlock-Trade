"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Button, CarouselDots, CloseButton, CustomImage } from "@/components/ui";

const SWIPE_PX = 50;
const ARROW_CLASS = "absolute top-1/2 z-10 hidden -translate-y-1/2 hover:!border-orange-500 hover:!bg-orange-500 md:flex";

// Full-screen tyre gallery, same as the website. Mount it only while it is open.
export default function PhotoViewer({ images, index, onSelect, onClose, name }) {
    const [dragX, setDragX] = useState(0);
    const startX = useRef(null);
    const last = images.length - 1;

    const goTo = (next) => {
        if (next >= 0 && next <= last) onSelect(next);
    };

    const handleKey = useEffectEvent((e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") goTo(index - 1);
        if (e.key === "ArrowRight") goTo(index + 1);
    });

    useEffect(() => {
        const onKeyDown = (e) => handleKey(e);
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    }, []);

    const endDrag = () => {
        if (startX.current === null) return;
        startX.current = null;
        setDragX(0);
        if (Math.abs(dragX) > SWIPE_PX) goTo(index + (dragX < 0 ? 1 : -1));
    };

    const cancelDrag = () => {
        startX.current = null;
        setDragX(0);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Tyre gallery"
            onClick={(e) => e.target === e.currentTarget && onClose()}
            className="fixed inset-0 z-[100] flex items-center justify-center overscroll-contain bg-black/95"
        >
            <CloseButton
                onClick={onClose}
                ariaLabel="Close gallery"
                className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10"
            />

            {index > 0 && (
                <Button variant="glass" size="lg" iconOnly pill onClick={() => goTo(index - 1)} aria-label="Previous image" icon={<FiChevronLeft size={22} />} className={`${ARROW_CLASS} left-3`} />
            )}
            {index < last && (
                <Button variant="glass" size="lg" iconOnly pill onClick={() => goTo(index + 1)} aria-label="Next image" icon={<FiChevronRight size={22} />} className={`${ARROW_CLASS} right-3`} />
            )}

            <div
                className="h-[80dvh] w-full max-w-5xl touch-pinch-zoom select-none overflow-hidden"
                onPointerDown={(e) => {
                    if (!e.isPrimary) return cancelDrag();
                    startX.current = e.clientX;
                    e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                    if (e.isPrimary && startX.current !== null) setDragX(e.clientX - startX.current);
                }}
                onPointerUp={endDrag}
                onPointerCancel={cancelDrag}
            >
                <div
                    className={`flex h-full w-full ${dragX ? "" : "transition-transform duration-300 ease-out motion-reduce:transition-none"}`}
                    style={{ transform: `translateX(calc(${-index * 100}% + ${dragX}px))` }}
                >
                    {images.map((image, i) => (
                        <div key={image} aria-hidden={i !== index} className="h-full w-full shrink-0">
                            {Math.abs(i - index) <= 1 && (
                                <CustomImage
                                    src={image}
                                    alt={`${name} - photo ${i + 1}`}
                                    fill
                                    draggable={false}
                                    sizes="(max-width: 1024px) 100vw, 1024px"
                                    skeletonClassName="!bg-transparent"
                                    imageClassName="object-contain"
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <CarouselDots
                size="lg"
                count={images.length}
                active={index}
                onSelect={onSelect}
                className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2"
            />
        </div>
    );
}
