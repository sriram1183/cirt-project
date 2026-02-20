package com.cirt.cirt_backend.dto;

import com.cirt.cirt_backend.enums.ComplaintCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ReportRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Category is required")
    private ComplaintCategory category;

    @jakarta.validation.constraints.Max(value = 90, message = "Latitude must be less than or equal to 90")
    @jakarta.validation.constraints.Min(value = -90, message = "Latitude must be greater than or equal to -90")
    private Double latitude;

    @jakarta.validation.constraints.Max(value = 180, message = "Longitude must be less than or equal to 180")
    @jakarta.validation.constraints.Min(value = -180, message = "Longitude must be greater than or equal to -180")
    private Double longitude;

    private String address;
    private String landmark;
    private String area;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ComplaintCategory getCategory() {
        return category;
    }

    public void setCategory(ComplaintCategory category) {
        this.category = category;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getLandmark() {
        return landmark;
    }

    public void setLandmark(String landmark) {
        this.landmark = landmark;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }
}
