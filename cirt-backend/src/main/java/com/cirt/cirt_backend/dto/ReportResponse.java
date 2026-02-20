package com.cirt.cirt_backend.dto;

import com.cirt.cirt_backend.enums.ComplaintCategory;
import com.cirt.cirt_backend.enums.Priority;

import java.time.LocalDateTime;

public class ReportResponse {

    private String id;
    private String title;
    private String description;
    private ComplaintCategory category;
    private Priority priority;
    private String status;
    private String uploadedBy;
    private LocalDateTime createdAt;
    private String filePath;
    private long upvotes;
    private long downvotes;
    private int score;
    private com.cirt.cirt_backend.enums.VoteType myVote;
    private Double latitude;
    private Double longitude;
    private String address;
    private String landmark;
    private String area;
    private String assignedEmployeeId;
    private String assignedEmployeeName;
    private String departmentId;

    public ReportResponse(String id, String title, String description, ComplaintCategory category, Priority priority,
            String status, String uploadedBy, LocalDateTime createdAt, String filePath, long upvotes, long downvotes,
            int score, com.cirt.cirt_backend.enums.VoteType myVote, Double latitude, Double longitude, String address,
            String landmark, String area, String assignedEmployeeId, String assignedEmployeeName, String departmentId) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.uploadedBy = uploadedBy;
        this.createdAt = createdAt;
        this.filePath = filePath;
        this.upvotes = upvotes;
        this.downvotes = downvotes;
        this.score = score;
        this.myVote = myVote;
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.landmark = landmark;
        this.area = area;
        this.assignedEmployeeId = assignedEmployeeId;
        this.assignedEmployeeName = assignedEmployeeName;
        this.departmentId = departmentId;
    }

    // Getters

    public String getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public ComplaintCategory getCategory() {
        return category;
    }

    public Priority getPriority() {
        return priority;
    }

    public String getStatus() {
        return status;
    }

    public String getUploadedBy() {
        return uploadedBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getFilePath() {
        return filePath;
    }

    public long getUpvotes() {
        return upvotes;
    }

    public long getDownvotes() {
        return downvotes;
    }

    public int getScore() {
        return score;
    }

    public com.cirt.cirt_backend.enums.VoteType getMyVote() {
        return myVote;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public String getAddress() {
        return address;
    }

    public String getLandmark() {
        return landmark;
    }

    public String getArea() {
        return area;
    }

    public String getAssignedEmployeeId() {
        return assignedEmployeeId;
    }

    public String getAssignedEmployeeName() {
        return assignedEmployeeName;
    }

    public String getDepartmentId() {
        return departmentId;
    }
}
