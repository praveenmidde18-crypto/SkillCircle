
package com.skillcircle.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillcircle.dto.GenerateRoadmapRequest;
import com.skillcircle.dto.RoadmapResponse;
import com.skillcircle.service.RoadmapService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/roadmaps")
public class RoadmapController {

    private final RoadmapService roadmapService;

    public RoadmapController(RoadmapService roadmapService) {
        this.roadmapService = roadmapService;
    }

    // Generate and save a roadmap
    @PostMapping("/generate")
    public ResponseEntity<RoadmapResponse> generateRoadmap(
            @Valid @RequestBody GenerateRoadmapRequest request) {

        RoadmapResponse response =
                roadmapService.generateRoadmap(request);

        return ResponseEntity.ok(response);
    }

    // Get all roadmaps belonging to the logged-in user
    @GetMapping
    public ResponseEntity<List<RoadmapResponse>> getMyRoadmaps() {

        return ResponseEntity.ok(
                roadmapService.getMyRoadmaps()
        );
    }

    // Get one roadmap by ID
    @GetMapping("/{id}")
    public ResponseEntity<RoadmapResponse> getRoadmapById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                roadmapService.getRoadmapById(id)
        );
    }

    // Update course completion
    @PatchMapping("/courses/{courseId}/completion")
    public ResponseEntity<Void> updateCourseCompletion(
            @PathVariable Long courseId,
            @RequestBody CourseCompletionRequest request) {

        if (request.completed() == null) {
            return ResponseEntity.badRequest().build();
        }

        roadmapService.updateCourseCompletion(
                courseId, request.completed());

        return ResponseEntity.noContent().build();
    }

    // Update course note
    @PatchMapping("/courses/{courseId}/note")
    public ResponseEntity<Void> updateCourseNote(
            @PathVariable Long courseId,
            @RequestBody CourseNoteRequest request) {

        roadmapService.updateCourseNote(
                courseId, request.note());

        return ResponseEntity.noContent().build();
    }

    // Request body for course completion
    public record CourseCompletionRequest(Boolean completed) {}

    // Request body for course note
    public record CourseNoteRequest(String note) {}
}
