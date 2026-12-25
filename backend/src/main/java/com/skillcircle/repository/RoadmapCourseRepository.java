
package com.skillcircle.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillcircle.entity.RoadmapCourse;

public interface RoadmapCourseRepository extends JpaRepository<RoadmapCourse, Long> {

    List<RoadmapCourse> findByPhaseId(Long phaseId);
}

