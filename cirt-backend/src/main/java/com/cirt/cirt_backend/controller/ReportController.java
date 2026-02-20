package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.dto.ReportRequest;
import com.cirt.cirt_backend.entity.Report;
import com.cirt.cirt_backend.service.ReportService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // 🔐 AUTHENTICATED – uploadedBy always set
    @PostMapping(consumes = { "multipart/form-data" })
    public com.cirt.cirt_backend.dto.ReportResponse createReport(
            @RequestPart("report") @jakarta.validation.Valid ReportRequest reportRequest,
            @RequestPart(value = "file", required = false) org.springframework.web.multipart.MultipartFile file,
            Authentication auth) throws java.io.IOException {
        try {
            Report report = new Report();
            report.setTitle(reportRequest.getTitle());
            report.setDescription(reportRequest.getDescription());
            report.setCategory(reportRequest.getCategory());
            report.setLatitude(reportRequest.getLatitude());
            report.setLongitude(reportRequest.getLongitude());
            report.setAddress(reportRequest.getAddress());
            report.setLandmark(reportRequest.getLandmark());
            report.setArea(reportRequest.getArea());

            if (file != null && !file.isEmpty()) {
                String uploadDir = "uploads/";
                java.nio.file.Path uploadPath = java.nio.file.Paths.get(uploadDir);
                if (!java.nio.file.Files.exists(uploadPath)) {
                    java.nio.file.Files.createDirectories(uploadPath);
                }

                // Create unique filename to avoid conflicts
                String fileName = java.util.UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
                java.nio.file.Path filePath = uploadPath.resolve(fileName);
                java.nio.file.Files.copy(file.getInputStream(), filePath,
                        java.nio.file.StandardCopyOption.REPLACE_EXISTING);

                // Save relative path to DB
                report.setFilePath("/uploads/" + fileName);
            }

            report.setUploadedBy(auth.getName());
            report.setCreatedAt(LocalDateTime.now());

            Report saved = reportService.save(report);
            return reportService.mapToResponse(saved, auth.getName());
        } catch (Exception e) {
            System.err.println("Error creating report: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping
    public List<com.cirt.cirt_backend.dto.ReportResponse> getReports(
            @RequestParam(required = false) String assignedTo,
            @RequestParam(required = false) String sortBy,
            Authentication auth) {
        List<Report> reports;
        if (assignedTo != null) {
            reports = reportService.getReportsByAssignedTo(assignedTo.trim());
        } else {
            reports = reportService.getAllReports(sortBy);
        }
        String userId = auth != null ? auth.getName() : null;
        return reports.stream().map(r -> reportService.mapToResponse(r, userId)).toList();
    }

    @GetMapping("/my")
    public List<com.cirt.cirt_backend.dto.ReportResponse> myReports(Authentication auth) {
        List<Report> reports = reportService.findByUploadedBy(auth.getName());
        return reports.stream().map(r -> reportService.mapToResponse(r, auth.getName())).toList();
    }

    @org.springframework.security.access.prepost.PreAuthorize("hasRole('EMPLOYEE')")
    @PutMapping("/{id}/status")
    public void updateStatus(
            @PathVariable String id,
            @RequestParam String status) {
        reportService.updateStatus(id, status);
    }

    @PostMapping("/{id}/vote")
    public void vote(@PathVariable String id, @RequestBody java.util.Map<String, String> body, Authentication auth) {
        String typeStr = body.get("voteType");
        com.cirt.cirt_backend.enums.VoteType type = com.cirt.cirt_backend.enums.VoteType.valueOf(typeStr);
        reportService.vote(id, auth.getName(), type);
    }

    @PutMapping("/{id}/assign-department")
    public void assignDepartment(@PathVariable String id, @RequestBody java.util.Map<String, String> body) {
        String departmentId = body.get("departmentId");
        reportService.assignToDepartment(id, departmentId);
    }

    @PutMapping("/{id}/assign-employee")
    public void assignEmployee(@PathVariable String id, @RequestBody java.util.Map<String, String> body,
            Authentication auth) {
        String employeeId = body.get("employeeId");
        if ("SELF".equals(employeeId) || employeeId == null) {
            // Find user by auth name inside service or here?
            // Service assignToEmployee expects UUID.
            // I need a method `assignToEmployeeByEmail(id, email)` in service to be clean.
            // Or update existing to handle it.
            reportService.assignToEmployeeByEmail(id, auth.getName());
        } else {
            reportService.assignToEmployee(id, employeeId);
        }
    }

    @GetMapping("/department")
    public List<com.cirt.cirt_backend.dto.ReportResponse> getDepartmentReports(Authentication auth) {
        List<Report> reports = reportService.getReportsForUserDepartment(auth.getName());
        return reports.stream().map(r -> reportService.mapToResponse(r, auth.getName())).toList();
    }

    /**
     * Get complaints assigned specifically to the logged-in employee.
     * Used by Employee Dashboard.
     */
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('EMPLOYEE')")
    @GetMapping("/assigned")
    public List<com.cirt.cirt_backend.dto.ReportResponse> getAssignedReports(Authentication auth) {
        List<Report> reports = reportService.getReportsAssignedToEmployee(auth.getName());
        return reports.stream().map(r -> reportService.mapToResponse(r, auth.getName())).toList();
    }

    @GetMapping("/nearby")
    public List<com.cirt.cirt_backend.dto.ReportResponse> getNearbyReports(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "5.0") Double radius,
            Authentication auth) {
        String userId = auth != null ? auth.getName() : "";
        List<Report> reports = reportService.getNearbyReports(lat, lng, radius, userId);
        return reports.stream().map(r -> reportService.mapToResponse(r, userId)).toList();
    }
}
