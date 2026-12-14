"use client";

import Image from "next/image";
import { useState } from "react";
import { FaExternalLinkAlt, FaStar } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import HorizontalScroller from "@/components/ui/HorizontalScroller";
import { formatCount, formatRating } from "@/lib/format";
import { EXTERNAL_LINK } from "@/lib/links";

function ReviewerAvatar({ src, name }) {
    const [failed, setFailed] = useState(false);
    const initial = (name || "G").trim().charAt(0).toUpperCase();

    if (!src || failed) {
        return (
            <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-500/15 text-sm font-bold text-orange-500 ring-1 ring-orange-500/30"
            >
                {initial}
            </span>
        );
    }

    return (
        <Image
            src={src}
            alt={name}
            width={40}
            height={40}
            unoptimized
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-white/15"
        />
    );
}

function ReviewStars({ rating = 5 }) {
    const filled = Math.round(rating);
    return (
        <span aria-label={`${rating} out of 5 stars`} className="flex items-center gap-0.5 text-xs">
            {[1, 2, 3, 4, 5].map((star) => (
                <FaStar key={star} aria-hidden="true" className={star <= filled ? "text-amber-400" : "text-white/15"} />
            ))}
        </span>
    );
}

export default function GoogleReviews({ data }) {
    if (!data) return null;
    const { rating = 4.9, count = 2485, placeUrl, reviews = [] } = data;

    return (
        <section id="reviews" aria-labelledby="google-reviews-heading" className="scroll-mt-24 border-t border-white/10 bg-[#0B0F19]">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
                            <FcGoogle aria-hidden="true" className="text-base" />
                            Verified Google Reviews
                        </p>
                        <h2 id="google-reviews-heading" className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                            Trusted by Riders &amp; Businesses Across India
                        </h2>
                        <p className="mt-1.5 text-sm text-white/60">
                            Real feedback from dealers, workshops, and riders who order from Torque Block.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
                            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xl">
                                <FcGoogle />
                            </span>
                            <div className="leading-tight">
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-black text-white">
                                        {formatRating(rating)}
                                        <span className="text-xs font-semibold text-white/50">/5</span>
                                    </span>
                                    <ReviewStars rating={rating} />
                                </div>
                                <p className="mt-0.5 text-xs text-white/60">
                                    Based on {formatCount(count)} Google Reviews
                                </p>
                            </div>
                        </div>

                        {placeUrl && (
                            <a
                                href={placeUrl}
                                {...EXTERNAL_LINK}
                                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-orange-500/50 hover:bg-orange-500/10"
                            >
                                View on Google
                                <FaExternalLinkAlt aria-hidden="true" className="text-[10px] text-orange-500" />
                            </a>
                        )}
                    </div>
                </div>

                {reviews.length > 0 && (
                    <HorizontalScroller label="Google reviews" className="mt-8" trackClassName="gap-4 pb-2">
                        {reviews.map((review) => (
                            <article
                                key={review.id}
                                className="flex w-[300px] shrink-0 snap-start flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#111827]/90 p-5 transition hover:border-white/20 sm:w-[340px]"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <ReviewerAvatar src={review.avatar} name={review.author} />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-white">{review.author}</p>
                                                {review.date && <p className="text-xs text-white/50">{review.date}</p>}
                                            </div>
                                        </div>
                                        <FcGoogle aria-hidden="true" className="mt-0.5 shrink-0 text-lg" />
                                    </div>
                                    <ReviewStars rating={review.rating} />
                                    <p className="line-clamp-5 text-sm leading-relaxed text-white/80">{review.text}</p>
                                </div>
                            </article>
                        ))}
                    </HorizontalScroller>
                )}
            </div>
        </section>
    );
}

