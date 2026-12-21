import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { BlogListClient } from "@/components/blog-list-client"
import { getBlogPosts } from "@/lib/public-data-server"
import { BookOpen } from "lucide-react"

// Posts are fetched server-side with ISR caching (Phase 5): page views
// are served from cache and never call the blog API from the browser.
export default async function BlogPage() {
    const posts = await getBlogPosts()

    return (
        <>
            <Header />
            <main className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 pt-24 pb-20">
                {/* Hero Section */}
                <div className="bg-gradient-to-r from-sky-600 to-blue-700 text-white py-20 mb-16">
                    <div className="container mx-auto px-4 max-w-6xl">
                        <div className="flex items-center gap-3 mb-4">
                            <BookOpen className="h-8 w-8" />
                            <Badge className="bg-white/20 text-white border-white/30 px-3 py-1">Knowledge Hub</Badge>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">Peak Kinetics Blog</h1>
                        <p className="text-xl text-sky-100 max-w-3xl leading-relaxed">
                            Expert insights on physical therapy, rehabilitation techniques, injury prevention, and optimal movement
                            for peak performance
                        </p>
                    </div>
                </div>

                <BlogListClient posts={posts} />
            </main>
            <Footer />
        </>
    )
}
