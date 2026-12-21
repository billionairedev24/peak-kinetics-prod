import { getVideos } from "@/lib/public-data-server"
import { VideoSectionClient } from "./video-section-client"

/**
 * Server component: fetches videos with ISR caching (see
 * lib/public-data-server.ts). Playback UI lives in VideoSectionClient.
 */
export async function VideoSection() {
    const videos = await getVideos()
    return <VideoSectionClient videos={videos} />
}
