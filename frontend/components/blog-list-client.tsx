"use client"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Search, Calendar, User, ArrowRight, BookOpen } from "lucide-react"
import Link from "next/link"
import type { BlogPost } from "@/lib/public-data-server"

/**
 * Client search/filter over blog posts fetched server-side with ISR
 * caching (Phase 5) — the browser never calls the blog API.
 */
export function BlogListClient({ posts }: { posts: BlogPost[] }) {
    const [searchQuery, setSearchQuery] = useState("")

    const filteredPosts = posts.filter(
        (post) =>
            post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
    )

    return (
        <div className="container mx-auto px-4 max-w-6xl">
            {/* Search Bar - Only show if there are posts */}
            {posts.length > 0 && (
                <div className="max-w-2xl mx-auto mb-16">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-500" />
                        <Input
                            placeholder="Search articles, topics, or tags..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-12 pr-6 h-14 text-base border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-xl shadow-sm"
                        />
                    </div>
                    {searchQuery && (
                        <p className="text-center text-sm text-slate-600 mt-4">
                            Found {filteredPosts.length} article{filteredPosts.length !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>
            )}

            {/* Blog Posts */}
            {posts.length === 0 ? (
                <div className="text-center py-20 max-w-md mx-auto">
                    <div className="w-20 h-20 bg-gradient-to-br from-sky-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <BookOpen className="h-10 w-10 text-sky-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Coming Soon</h3>
                    <p className="text-gray-600 text-lg leading-relaxed">
                        We're preparing expert content on physical therapy, rehabilitation, and wellness. Check back soon!
                    </p>
                </div>
            ) : filteredPosts.length === 0 ? (
                <div className="text-center py-20 max-w-md mx-auto">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search className="h-10 w-10 text-slate-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No Results Found</h3>
                    <p className="text-gray-600 text-lg">Try adjusting your search terms or browse all articles.</p>
                </div>
            ) : (
                <div className="space-y-12">
                    {filteredPosts.map((post) => (
                        <Link key={post.id} href={`/blog/post?id=${post.id}`}>
                            <article className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-sky-300">
                                <div className="grid md:grid-cols-5 gap-6 p-6 md:p-8">
                                    {/* Article Content */}
                                    <div className="md:col-span-3 flex flex-col justify-center">
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {post.tags.slice(0, 3).map((tag) => (
                                                <Badge
                                                    key={tag}
                                                    variant="outline"
                                                    className="bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100"
                                                >
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>

                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 group-hover:text-sky-600 transition-colors leading-tight">
                                            {post.title}
                                        </h2>

                                        <p className="text-gray-600 text-lg mb-6 leading-relaxed line-clamp-3">{post.excerpt}</p>

                                        <div className="flex items-center gap-6 text-sm text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-sky-500" />
                                                <span className="font-medium">{post.author.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-sky-500" />
                                                {new Date(post.publishedAt).toLocaleDateString("en-US", {
                                                    month: "long",
                                                    day: "numeric",
                                                    year: "numeric",
                                                })}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-sky-600 font-medium mt-6 group-hover:gap-4 transition-all">
                                            Read Article
                                            <ArrowRight className="h-5 w-5" />
                                        </div>
                                    </div>

                                    {/* Featured Image */}
                                    <div className="md:col-span-2 order-first md:order-last">
                                        <div className="relative h-64 md:h-full min-h-[250px] rounded-xl overflow-hidden bg-gradient-to-br from-sky-50 to-blue-50">
                                            {post.featuredImage ? (
                                                <img
                                                    src={post.featuredImage || "/placeholder.svg"}
                                                    alt={post.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <BookOpen className="h-20 w-20 text-sky-600" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
