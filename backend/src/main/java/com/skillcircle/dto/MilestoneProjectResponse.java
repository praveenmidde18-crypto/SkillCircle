
package com.skillcircle.dto;

import java.util.List;

public class MilestoneProjectResponse {

    private String title;
    private String summary;
    private List<ProjectDeliverableResponse> deliverables;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<ProjectDeliverableResponse> getDeliverables() {
        return deliverables;
    }

    public void setDeliverables(
            List<ProjectDeliverableResponse> deliverables) {
        this.deliverables = deliverables;
    }
}
