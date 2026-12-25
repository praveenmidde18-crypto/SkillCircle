
package com.skillcircle.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillcircle.dto.YouTubeVideoResponse;
import com.skillcircle.service.YouTubeService;

@RestController
@RequestMapping("/api/v1/youtube")
@CrossOrigin(origins = "http://localhost:3000")
public class YouTubeController {

    private final YouTubeService youTubeService;

    public YouTubeController(YouTubeService youTubeService) {
        this.youTubeService = youTubeService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<YouTubeVideoResponse>> searchVideos(
            @RequestParam String query) {

        List<YouTubeVideoResponse> videos =
                youTubeService.searchVideos(query);

        return ResponseEntity.ok(videos);
    }
}
