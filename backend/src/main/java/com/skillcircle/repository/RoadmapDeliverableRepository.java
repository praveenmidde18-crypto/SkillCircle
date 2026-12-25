
package com.skillcircle.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillcircle.entity.RoadmapDeliverable;

public interface RoadmapDeliverableRepository extends JpaRepository<RoadmapDeliverable, Long> {

    List<RoadmapDeliverable> findByPhaseId(Long phaseId);
}
