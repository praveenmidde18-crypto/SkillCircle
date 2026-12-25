
package com.skillcircle.dto;

public class CourseResourceResponse {

    private String id;
    private String title;
    private String provider;
    private String creator;
    private String format;
    private Double durationHours;
    private String difficulty;
    private String description;
    private String url;
    private Boolean completed;
    private String note;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getCreator() { return creator; }
    public void setCreator(String creator) { this.creator = creator; }

    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }

    public Double getDurationHours() { return durationHours; }
    public void setDurationHours(Double durationHours) {
        this.durationHours = durationHours;
    }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public Boolean getCompleted() { return completed; }
    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
