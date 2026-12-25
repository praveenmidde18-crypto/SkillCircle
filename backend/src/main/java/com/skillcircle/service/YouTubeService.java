package com.skillcircle.service;

import com.skillcircle.dto.YouTubeVideoResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class YouTubeService {

    @Value("${youtube.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<YouTubeVideoResponse> searchVideos(String query) {

        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new IllegalStateException(
                        "YouTube API key is missing."
                );
            }

            if (query == null || query.isBlank()) {
                throw new IllegalArgumentException(
                        "Search query cannot be empty."
                );
            }

            // Remove generic roadmap words from the search.
            String cleanedQuery = query.trim()
                    .replaceAll(
                            "(?i)\\b(developer|learning|roadmap|tutorial)\\b",
                            ""
                    )
                    .replaceAll("\\s+", " ")
                    .trim();

            if (cleanedQuery.isBlank()) {
                cleanedQuery = query.trim();
            }

            String[] words = cleanedQuery.split("\\s+");

            String searchQuery = String.join(
                    " ",
                    Arrays.copyOf(words, Math.min(words.length, 4))
            );

            String url = UriComponentsBuilder
                    .fromUriString(
                            "https://www.googleapis.com/youtube/v3/search"
                    )
                    .queryParam("part", "snippet")
                    .queryParam("q", searchQuery)
                    .queryParam("type", "video")
                    .queryParam("maxResults", 12)
                    .queryParam("regionCode", "IN")
                    .queryParam("relevanceLanguage", "en")
                    .queryParam("key", apiKey.trim())
                    .build()
                    .encode()
                    .toUriString();

            System.out.println(
                    "YouTube search started for: " + searchQuery
            );

            String response = restTemplate.getForObject(
                    url, String.class
            );

            if (response == null || response.isBlank()) {
                throw new IllegalStateException(
                        "YouTube API returned an empty response."
                );
            }

            JsonNode root = objectMapper.readTree(response);

            if (root.has("error")) {
                String errorMessage = root.path("error")
                        .path("message")
                        .asText("Unknown YouTube API error");

                throw new IllegalStateException(
                        "YouTube API error: " + errorMessage
                );
            }

            JsonNode items = root.path("items");

            if (!items.isArray()) {
                throw new IllegalStateException(
                        "YouTube API response does not contain a valid items array."
                );
            }

            System.out.println(
                    "YouTube API region: "
                    + root.path("regionCode").asText("unknown")
                    + ", total results: "
                    + root.path("pageInfo")
                            .path("totalResults").asInt(-1)
                    + ", items returned: "
                    + items.size()
            );

            List<YouTubeVideoResponse> videos = new ArrayList<>();

            for (JsonNode item : items) {

                JsonNode snippet = item.path("snippet");

                String videoId = item.path("id")
                        .path("videoId")
                        .asText();

                if (videoId.isBlank()) {
                    continue;
                }

                String thumbnail = snippet.path("thumbnails")
                        .path("high")
                        .path("url")
                        .asText();

                if (thumbnail.isBlank()) {
                    thumbnail = snippet.path("thumbnails")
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

        } catch (RestClientResponseException e) {

            System.err.println(
                    "YouTube HTTP error. Status: "
                            + e.getStatusCode()
            );

            System.err.println(
                    "YouTube response: "
                            + e.getResponseBodyAsString()
            );

            throw new RuntimeException(
                    "YouTube API request failed. HTTP status: "
                            + e.getStatusCode(), e
            );

        } catch (Exception e) {

            System.err.println(
                    "YouTube search failed: " + e.getMessage()
            );

            throw new RuntimeException(
                    "Unable to fetch YouTube videos: "
                            + e.getMessage(), e
            );
        }
    }
}
