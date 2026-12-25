
package com.skillcircle.dto;

import java.util.List;

public class RoadmapPhaseResponse {

    private String id;
    private Integer order;
    private String title;
    private Integer durationWeeks;
    private String objective;
    private List<String> skills;
    private List<CourseResourceResponse> courses;
    private MilestoneProjectResponse project;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Integer getOrder() { return order; }
    public void setOrder(Integer order) { this.order = order; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Integer getDurationWeeks() { return durationWeeks; }
    public void setDurationWeeks(Integer durationWeeks) {
        this.durationWeeks = durationWeeks;
    }

    public String getObjective() { return objective; }
    public void setObjective(String objective) {
        this.objective = objective;
    }

    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }

    public List<CourseResourceResponse> getCourses() { return courses; }
    public void setCourses(List<CourseResourceResponse> courses) {
        this.courses = courses;
    }

    public MilestoneProjectResponse getProject() { return project; }
    public void setProject(MilestoneProjectResponse project) {
        this.project = project;
    }
}
