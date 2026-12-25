
package com.skillcircle.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillcircle.entity.RoadmapPhase;

public interface RoadmapPhaseRepository extends JpaRepository<RoadmapPhase, Long> {

    List<RoadmapPhase> findByRoadmapIdOrderByPhaseOrderAsc(Long roadmapId);
}

