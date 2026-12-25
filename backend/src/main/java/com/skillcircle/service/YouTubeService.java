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
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class YouTubeService {

    @Value("${youtube.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Cache results for six hours.
    private static final long CACHE_DURATION =
            6 * 60 * 60 * 1000L;

    private final Map<String, CachedVideos> videoCache =
            new ConcurrentHashMap<>();

    // Stop repeatedly calling Google after quota exhaustion.
    private volatile boolean quotaExceeded = false;

    private record CachedVideos(
            List<YouTubeVideoResponse> videos,
            long createdAt
    ) {}

    public List<YouTubeVideoResponse> searchVideos(String query) {

        if (query == null || query.isBlank()) {
            return new ArrayList<>();
        }

        String searchQuery = cleanQuery(query);
        String cacheKey = searchQuery.toLowerCase();

        // 1. Return cached results first.
        CachedVideos cached = videoCache.get(cacheKey);

        if (cached != null
                && System.currentTimeMillis() - cached.createdAt()
                < CACHE_DURATION) {

            System.out.println(
                    "YouTube cache hit: " + cacheKey
            );

            return new ArrayList<>(cached.videos());
        }

        // 2. Use fallback if quota is exhausted.
        if (quotaExceeded) {

            System.out.println(
                    "YouTube quota exhausted. Using fallback."
            );

            return getFallbackVideos(searchQuery);
        }

        // 3. Use fallback if API key is unavailable.
        if (apiKey == null || apiKey.isBlank()) {

            System.out.println(
                    "YouTube API key missing. Using fallback."
            );

            return getFallbackVideos(searchQuery);
        }

        try {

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
                    "YouTube search started: " + searchQuery
            );

            String response = restTemplate.getForObject(
                    url, String.class
            );

            if (response == null || response.isBlank()) {
                return getFallbackVideos(searchQuery);
            }

            JsonNode root = objectMapper.readTree(response);

            if (root.has("error")) {

                String errorMessage = root.path("error")
                        .path("message")
                        .asText("Unknown YouTube API error");

                System.err.println(
                        "YouTube API error: " + errorMessage
                );

                if (isQuotaError(root.toString())) {
                    quotaExceeded = true;
                }

                return getFallbackVideos(searchQuery);
            }

            JsonNode items = root.path("items");

            if (!items.isArray() || items.isEmpty()) {

                System.out.println(
                        "No YouTube results. Using fallback."
                );

                return getFallbackVideos(searchQuery);
            }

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

            if (videos.isEmpty()) {
                return getFallbackVideos(searchQuery);
            }

            // 4. Cache successful results.
            videoCache.put(
                    cacheKey,
                    new CachedVideos(
                            List.copyOf(videos),
                            System.currentTimeMillis()
                    )
            );

            System.out.println(
                    "YouTube videos found and cached: "
                            + videos.size()
            );

            return videos;

        } catch (RestClientResponseException e) {

            String errorBody = e.getResponseBodyAsString();

            System.err.println(
                    "YouTube HTTP error: " + e.getStatusCode()
            );

            if (e.getStatusCode().value() == 403
                    && isQuotaError(errorBody)) {

                quotaExceeded = true;

                System.out.println(
                        "YouTube daily quota exhausted. "
                                + "Fallback activated."
                );
            }

            // Do not fail the roadmap because YouTube is unavailable.
            return getFallbackVideos(searchQuery);

        } catch (Exception e) {

            System.err.println(
                    "YouTube search failed: " + e.getMessage()
            );

            return getFallbackVideos(searchQuery);
        }
    }

    private String cleanQuery(String query) {

        String cleaned = query.trim()
                .replaceAll(
                        "(?i)\\b(developer|learning|roadmap|tutorial)\\b",
                        ""
                )
                .replaceAll("\\s+", " ")
                .trim();

        if (cleaned.isBlank()) {
            cleaned = query.trim();
        }

        String[] words = cleaned.split("\\s+");

        return String.join(
                " ",
                Arrays.copyOf(words, Math.min(words.length, 4))
        );
    }

    private boolean isQuotaError(String response) {

        String value = response.toLowerCase();

        return value.contains("quotaexceeded")
                || value.contains("dailylimitexceeded")
                || value.contains("quota");
    }

    private YouTubeVideoResponse createVideo(
            String id,
            String title,
            String description,
            String channel) {

        return new YouTubeVideoResponse(
                id,
                title,
                description,
                "https://img.youtube.com/vi/"
                        + id + "/hqdefault.jpg",
                channel,
                "",
                "https://www.youtube.com/watch?v=" + id
        );
    }

    private List<YouTubeVideoResponse> getFallbackVideos(
            String query) {

        String topic = query.toLowerCase();

        List<YouTubeVideoResponse> videos = new ArrayList<>();

        if (topic.contains("spring")) {

            videos.add(createVideo(
                    "vtPkZShrvXQ",
                    "Spring Boot Tutorial for Beginners",
                    "Introduction to Spring Boot and backend development.",
                    "freeCodeCamp.org"
            ));

            videos.add(createVideo(
                    "A74TOX803D0",
                    "Java Programming for Beginners",
                    "Java programming fundamentals.",
                    "freeCodeCamp.org"
            ));

        } else if (topic.contains("python")) {

            videos.add(createVideo(
                    "rfscVS0vtbw",
                    "Learn Python - Full Course for Beginners",
                    "Complete Python programming course.",
                    "freeCodeCamp.org"
            ));

            videos.add(createVideo(
                    "eWRfhZUzrAc",
                    "Python for Beginners",
                    "Python fundamentals and practical projects.",
                    "freeCodeCamp.org"
            ));

        } else if (topic.contains("java")) {

            videos.add(createVideo(
                    "A74TOX803D0",
                    "Java Programming for Beginners",
                    "Java programming fundamentals.",
                    "freeCodeCamp.org"
            ));

            videos.add(createVideo(
                    "xk4_1vDrzzo",
                    "Java Full Course",
                    "Java and object-oriented programming.",
                    "Bro Code"
            ));

        } else if (topic.contains("machine learning")
                || topic.contains("artificial intelligence")
                || topic.contains("ai")) {

            videos.add(createVideo(
                    "i_LwzRVP7bg",
                    "Machine Learning for Everybody",
                    "Machine learning fundamentals.",
                    "freeCodeCamp.org"
            ));

        } else if (topic.contains("sql")
                || topic.contains("database")
                || topic.contains("data analyst")) {

            videos.add(createVideo(
                    "HXV3zeQKqGY",
                    "SQL Tutorial - Full Database Course",
                    "SQL fundamentals and database queries.",
                    "freeCodeCamp.org"
            ));

        } else {

            videos.add(createVideo(
                    "rfscVS0vtbw",
                    "Learn Python - Full Course for Beginners",
                    "Beginner-friendly programming course.",
                    "freeCodeCamp.org"
            ));
        }

        System.out.println(
                "Fallback recommendations returned: "
                        + videos.size()
        );

        return videos;
    }
}
