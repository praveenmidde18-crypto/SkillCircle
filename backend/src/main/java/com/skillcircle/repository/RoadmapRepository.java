
package com.skillcircle.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillcircle.entity.Roadmap;

public interface RoadmapRepository extends JpaRepository<Roadmap, Long> {

    List<Roadmap> findByUserIdOrderByCreatedAtDesc(Long userId);
}
