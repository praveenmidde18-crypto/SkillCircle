```java
package com.skillcircle.service;

import com.skillcircle.dto.YouTubeVideoResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.util.UriComponentsBuilder;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class YouTubeService {

    @Value("${youtube.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<YouTubeVideoResponse> searchVideos(String query) {

        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException(
                    "YouTube API key is missing."
                );
            }

            if (query == null || query.isBlank()) {
                throw new RuntimeException(
                    "YouTube search query is empty."
                );
            }

            String[] words = query.trim().split("\\s+");

            String searchQuery = String.join(
                " ",
                Arrays.copyOf(words, Math.min(words.length, 4))
            );

            String url = UriComponentsBuilder
                .fromUriString(
                    "https://www.googleapis.com/youtube/v3/search"
                )
                .queryParam("part", "snippet")
                .queryParam("q", searchQuery + " tutorial")
                .queryParam("type", "video")
                .queryParam("maxResults", 12)
                .queryParam("key", apiKey)
                .build()
                .encode()
                .toUriString();

            String response = restTemplate.getForObject(
                url, String.class
            );

            if (response == null || response.isBlank()) {
                throw new RuntimeException(
                    "Google YouTube API returned an empty response."
                );
            }

            JsonNode root = objectMapper.readTree(response);

            // Check whether Google returned an API error.
            if (root.has("error")) {
                JsonNode error = root.path("error");

                String message = error.path("message").asText(
                    "Unknown YouTube API error"
                );

                String code = error.path("code").asText();

                throw new RuntimeException(
                    "YouTube API error " + code + ": " + message
                );
            }

            JsonNode items = root.path("items");

            if (!items.isArray()) {
                throw new RuntimeException(
                    "YouTube API response does not contain a valid items array."
                );
            }

            List<YouTubeVideoResponse> videos = new ArrayList<>();

            for (JsonNode item : items) {

                JsonNode snippet = item.path("snippet");

                String videoId = item
                    .path("id")
                    .path("videoId")
                    .asText();

                if (videoId.isBlank()) {
                    continue;
                }

                String thumbnail = snippet
                    .path("thumbnails")
                    .path("high")
                    .path("url")
                    .asText();

                if (thumbnail.isBlank()) {
                    thumbnail = snippet
                        .path("thumbnails")
                        .path("default")
                        .path("url")
                        .asText();
                }

                videos.add(new YouTubeVideoResponse(
                    videoId,
                    snippet.path("title").asText(),
                    snippet.path("description").asText(),
                    thumbnail,
                    snippet.path("channelTitle").asText(),
                    snippet.path("publishedAt").asText(),
                    "https://www.youtube.com/watch?v=" + videoId
                ));
            }

            System.out.println(
                "YouTube search completed. Videos found: "
                    + videos.size()
            );

            return videos;

        } catch (HttpStatusCodeException e) {

            // Log Google's error response without exposing the API key.
            System.err.println(
                "YouTube HTTP error: "
                    + e.getStatusCode()
                    + " - "
                    + e.getResponseBodyAsString()
            );

            throw new RuntimeException(
                "YouTube API request failed with HTTP "
                    + e.getStatusCode()
            );

        } catch (Exception e) {

            System.err.println(
                "YouTube search failed: " + e.getMessage()
            );

            throw new RuntimeException(
                "Unable to fetch YouTube videos: "
                    + e.getMessage(),
                e
            );
        }
    }
}
```
