import { apiClient } from "./apiClient";

export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  channelTitle: string;
  publishedAt: string;
  videoUrl: string;
}

export async function searchYouTubeVideos(
  query: string
): Promise<YouTubeVideo[]> {
  const response = await apiClient.get<YouTubeVideo[]>(
    "/api/v1/youtube/search",
    {
      params: { query },
    }
  );

  return response.data;
}