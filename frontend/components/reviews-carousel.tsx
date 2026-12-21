"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ReviewDetailModal } from "./review-detail-modal"
import { ReviewModal } from "./review-modal"
import { useSiteSettings } from "./site-settings-provider"
import type { Review } from "@/lib/public-data-server"
import { Star } from "lucide-react"

/**
 * Client carousel for patient reviews. Data arrives as a prop from the
 * server component (reviews-section.tsx), which fetches with ISR caching —
 * the browser never calls the reviews API (Phase 5).
 */
export function ReviewsCarousel({ initialReviews }: { initialReviews: Review[] }) {
    const settings = useSiteSettings()
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const [selectedReview, setSelectedReview] = useState<Review | null>(null)
    const [reviews, setReviews] = useState<Review[]>(initialReviews)
    const [isPaused, setIsPaused] = useState(false)
    const [reviewModalOpen, setReviewModalOpen] = useState(false)

    const handleNewReview = (r: Omit<Review, "id" | "date">) => {
        setReviews((prev) => [
            {
                ...r,
                id: `pending-${Date.now()}`,
                date: "Just now",
            } as Review,
            ...prev,
        ])
    }

    useEffect(() => {
        const container = scrollContainerRef.current
        if (!container || isPaused) return

        let animationId: number
        const scrollSpeed = 0.5 // pixels per frame

        const animate = () => {
            if (!container) return

            container.scrollLeft += scrollSpeed

            // When we reach the end, reset to beginning for infinite loop
            if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
                container.scrollLeft = 0
            }

            animationId = requestAnimationFrame(animate)
        }

        animationId = requestAnimationFrame(animate)

        return () => {
            if (animationId) {
                cancelAnimationFrame(animationId)
            }
        }
    }, [isPaused, reviews])

    const ratedReviews = reviews.filter((r) => r.rating >= 1)

    const googleReviewButton = settings.googleReviewUrl ? (
        <a href={settings.googleReviewUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="gap-2 h-12 px-6">
                <Star className="h-4 w-4" aria-hidden="true" />
                Review us on Google
            </Button>
        </a>
    ) : null

    if (reviews.length === 0) {
        return (
            <section id="reviews" className="py-24 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center py-20 max-w-md mx-auto">
                        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Patient Reviews</h2>
                        <p className="text-lg text-muted-foreground mb-8">Be the first to share your experience!</p>
                        <div className="flex flex-wrap gap-3 justify-center">
                            <Button onClick={() => setReviewModalOpen(true)} className="gap-2 h-12 px-6">
                                <span>+</span>
                                Leave a Review
                            </Button>
                            {googleReviewButton}
                        </div>
                    </div>
                </div>
                <ReviewModal
                    isOpen={reviewModalOpen}
                    onClose={() => setReviewModalOpen(false)}
                    onSubmit={handleNewReview}
                />
            </section>
        )
    }

    return (
        <section id="reviews" className="py-24 bg-background">
            <div className="container mx-auto px-4">
                <div className="flex items-end justify-between mb-16 gap-8 flex-col lg:flex-row">
                    <div className="flex-1">
                        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
                            Patient Reviews & <span className="text-primary">Success Stories</span>
                        </h2>
                        <p className="text-lg text-muted-foreground max-w-2xl text-pretty">
                            Real stories from patients who've transformed their lives with PeakKinetics.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 flex-shrink-0">
                        <Button
                            onClick={() => setReviewModalOpen(true)}
                            className="gap-2 h-12 px-6"
                        >
                            <span>+</span>
                            Leave a Review
                        </Button>
                        {googleReviewButton}
                    </div>
                </div>

                <div className="relative group">
                    <div
                        ref={scrollContainerRef}
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                        className="flex gap-6 overflow-x-hidden pb-4"
                        style={{
                            scrollBehavior: "auto",
                            WebkitOverflowScrolling: "touch",
                        }}
                    >
                        {[...reviews, ...reviews].map((review, index) => (
                            <Card
                                key={`${review.id}-${index}`}
                                className="flex-shrink-0 w-full sm:w-96 cursor-pointer group/card hover:shadow-xl transition-all duration-300 border-0 shadow-lg overflow-hidden"
                                onClick={() => setSelectedReview(review)}
                            >
                                <div className="p-6 h-full flex flex-col">
                                    {/* Rating */}
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex gap-1">
                                            {[...Array(review.rating)].map((_, i) => (
                                                <span key={i} className="text-yellow-400 text-xl">
                                                    ★
                                                </span>
                                            ))}
                                        </div>
                                        {review.source === 'GOOGLE' && (
                                            <div className="flex items-center gap-1 bg-sky-50 text-sky-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                                                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.92 3.36-2.08 4.48-1.52 1.48-3.84 3.08-7.84 3.08-6.16 0-11-4.84-11-11s4.84-11 11-11c3.48 0 5.92 1.36 7.84 3.2l2.32-2.32C18.6 1.44 15.76 0 12.48 0 6.48 0 1.6 4.84 1.6 10.92s4.88 10.92 10.88 10.92c3.28 0 5.8-1.08 7.8-3.16 2.08-2.08 2.72-5 2.72-7.32 0-.72-.04-1.36-.16-2.04H12.48z" />
                                                </svg>
                                                Google
                                            </div>
                                        )}
                                    </div>

                                    {/* Review Text */}
                                    <p className="text-muted-foreground mb-6 leading-relaxed flex-1 text-balance">"{review.text}"</p>

                                    {/* Author Info */}
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-muted">
                                            <img
                                                src={review.image}
                                                alt={review.name}
                                                className="object-cover w-full h-full"
                                            />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-foreground">{review.name}</div>
                                            <div className="text-sm text-muted-foreground">{review.role}</div>
                                        </div>
                                    </div>

                                    {/* Date and Treatment */}
                                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                                        <span>{review.date}</span>
                                        {review.treatment && (
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${review.source === 'GOOGLE' ? 'bg-sky-100 text-sky-700' : 'bg-primary/10 text-primary'
                                                }`}>
                                                {review.treatment}
                                            </span>
                                        )}
                                    </div>

                                    {/* Click hint */}
                                    <div className="text-xs text-primary mt-3 group-hover/card:underline">
                                        Click to read full review →
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>

                    {isPaused && (
                        <div className="absolute top-4 right-4 bg-primary/90 text-white px-3 py-1 rounded-full text-sm font-medium">
                            Paused
                        </div>
                    )}
                </div>

                {ratedReviews.length > 0 && (
                    <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <div>
                            <div className="text-4xl font-bold text-primary mb-2">{ratedReviews.length}</div>
                            <div className="text-muted-foreground">Patient Reviews Shown</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-primary mb-2">
                                {(ratedReviews.reduce((acc, r) => acc + r.rating, 0) / ratedReviews.length).toFixed(1)}
                                /5
                            </div>
                            <div className="text-muted-foreground">Average Rating</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-primary mb-2">
                                {Math.round((ratedReviews.filter((r) => r.rating >= 4).length / ratedReviews.length) * 100)}%
                            </div>
                            <div className="text-muted-foreground">Rated 4 Stars or Higher</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            {selectedReview && <ReviewDetailModal review={selectedReview} onClose={() => setSelectedReview(null)} />}
            <ReviewModal
                isOpen={reviewModalOpen}
                onClose={() => setReviewModalOpen(false)}
                onSubmit={handleNewReview}
            />
        </section>
    )
}
