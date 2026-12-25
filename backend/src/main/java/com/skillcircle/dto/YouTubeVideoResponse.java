
package com.skillcircle.dto;

public record YouTubeVideoResponse(
        String videoId,
        String title,
        String description,
        String thumbnailUrl,
        String channelTitle,
        String publishedAt,
        String videoUrl
) {
}
