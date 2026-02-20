package com.cirt.cirt_backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cirt.cirt_backend.entity.Assignment;
import com.cirt.cirt_backend.entity.Report;
import com.cirt.cirt_backend.repository.AssignmentRepository;
import com.cirt.cirt_backend.repository.ReportRepository;

@Service
@Transactional
public class ReportService {

    private final ReportRepository reportRepository;
    private final AssignmentRepository assignmentRepository;

    private final com.cirt.cirt_backend.repository.ComplaintVoteRepository voteRepository;
    private final com.cirt.cirt_backend.repository.DepartmentRepository departmentRepository;
    private final com.cirt.cirt_backend.repository.UserRepository userRepository;

    public ReportService(ReportRepository reportRepository,
            AssignmentRepository assignmentRepository,

            com.cirt.cirt_backend.repository.ComplaintVoteRepository voteRepository,
            com.cirt.cirt_backend.repository.DepartmentRepository departmentRepository,
            com.cirt.cirt_backend.repository.UserRepository userRepository) {
        this.reportRepository = reportRepository;
        this.assignmentRepository = assignmentRepository;
        this.voteRepository = voteRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
    }

    // ✅ USED BY ReportController (POST /api/reports)
    public Report createReport(Report report) {
        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.NEW);
        return reportRepository.save(report);
    }

    // ✅ USED BY AssignmentService & ReportController
    public Report getReportById(String id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));
    }

    public Report save(Report report) {
        return reportRepository.save(report);
    }

    // ✅ USED BY ReportController (GET /api/reports)
    public List<Report> getAllReports(String sortBy) {
        List<Report> reports = reportRepository.findAll();
        if ("score".equalsIgnoreCase(sortBy)) {
            reports.sort((a, b) -> b.getScore().compareTo(a.getScore()));
        }
        return reports;
    }

    // Kept for backward compatibility if needed, but primary getAllReports is above
    public List<Report> getAllReports() {
        return getAllReports(null);
    }

    // ✅ USED BY Employee Dashboard
    public List<Report> getReportsByAssignedTo(String assignedTo) {
        List<Assignment> assignments = assignmentRepository.findByAssignedToContainingIgnoreCase(assignedTo);
        List<Report> reports = new ArrayList<>();
        for (Assignment assignment : assignments) {
            reports.add(assignment.getReport());
        }
        return reports;
    }

    public List<Report> getNearbyReports(Double lat, Double lng, Double radius, String userId) {
        return reportRepository.findNearbyReports(lat, lng, radius, userId);
    }

    public List<Report> getReportsByUser(String username) {
        return reportRepository.findByUploadedBy(username);
    }

    public List<Report> findByUploadedBy(String username) {
        return reportRepository.findByUploadedBy(username);
    }

    public void updateStatus(String reportId, String status) {
        Report report = getReportById(reportId);
        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.valueOf(status));
        reportRepository.save(report);
    }

    public void assignToDepartment(String reportId, String departmentId) {
        Report report = getReportById(reportId);
        var dept = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        report.setDepartment(dept);
        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);
        reportRepository.save(report);
    }

    public void assignToEmployee(String reportId, String employeeId) {
        System.out.println("[ASSIGN] assignToEmployee - reportId=" + reportId + ", employeeId=" + employeeId);
        System.out.flush();

        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found: " + reportId));
        System.out.println("[ASSIGN] Found report: " + report.getId() + ", currentEmployee=" +
                (report.getAssignedEmployee() != null ? report.getAssignedEmployee().getId() : "null"));
        System.out.flush();

        var employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + employeeId));
        System.out.println("[ASSIGN] Found employee: " + employee.getId() + " - " + employee.getName());
        System.out.flush();

        report.setAssignedEmployee(employee);
        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);

        System.out.println("[ASSIGN] Before save - assignedEmployee=" +
                (report.getAssignedEmployee() != null ? report.getAssignedEmployee().getId() : "null"));
        System.out.flush();

        Report saved = reportRepository.saveAndFlush(report);

        System.out.println("[ASSIGN] After saveAndFlush - assignedEmployee=" +
                (saved.getAssignedEmployee() != null ? saved.getAssignedEmployee().getId() : "null"));
        System.out.flush();
    }

    public void assignToEmployeeByEmail(String reportId, String email) {
        System.out.println("DEBUG: assignToEmployeeByEmail called with reportId=" + reportId + ", email=" + email);

        Report report = getReportById(reportId);
        var employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        System.out.println("DEBUG: Found employee by email: " + employee.getId() + " - " + employee.getName());

        report.setAssignedEmployee(employee);
        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);
        Report saved = reportRepository.save(report);
        System.out.println("DEBUG: Saved report. AssignedEmployee ID: " +
                (saved.getAssignedEmployee() != null ? saved.getAssignedEmployee().getId() : "NULL"));
    }

    public List<Report> getReportsByDepartment(String departmentId) {
        return reportRepository.findByDepartmentId(departmentId);
    }

    public List<Report> getReportsForUserDepartment(String username) {
        var user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getDepartment() == null) {
            return new java.util.ArrayList<>();
        }

        return reportRepository.findByDepartmentId(user.getDepartment().getId());
    }

    /**
     * Get all reports assigned to the employee identified by email (logged-in
     * user).
     * Uses the User.id as the assignedEmployee reference.
     */
    public List<Report> getReportsAssignedToEmployee(String email) {
        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        System.out.println("DEBUG: getReportsAssignedToEmployee for email=" + email + ", userId=" + user.getId());

        List<Report> reports = reportRepository.findByAssignedEmployeeId(user.getId());
        System.out.println("DEBUG: Found " + reports.size() + " reports assigned to employee");

        return reports;
    }

    public void vote(String reportId, String userId, com.cirt.cirt_backend.enums.VoteType type) {
        Report report = getReportById(reportId);

        // 1. Block own complaint voting
        if (report.getUploadedBy().equals(userId)) {
            throw new RuntimeException("You cannot vote on your own complaint.");
        }

        java.util.Optional<com.cirt.cirt_backend.entity.ComplaintVote> existingVote = voteRepository
                .findByReportIdAndUserId(reportId, userId);

        if (existingVote.isPresent()) {
            com.cirt.cirt_backend.entity.ComplaintVote vote = existingVote.get();
            if (vote.getVoteType() == type) {
                // Remove vote if same type (toggle)
                voteRepository.delete(vote);
            } else {
                // Switch vote
                vote.setVoteType(type);
                voteRepository.save(vote);
            }
        } else {
            // New vote
            com.cirt.cirt_backend.entity.ComplaintVote newVote = new com.cirt.cirt_backend.entity.ComplaintVote(report,
                    userId, type);
            voteRepository.save(newVote);
        }

        // Update Score (Denormalized)
        updateReportScore(report);
    }

    private void updateReportScore(Report report) {
        // Refresh votes from DB to ensure accuracy
        // Since we modified votes table, we should fetch votes via repository or
        // refresh entity
        // Here we can just count via relationship if transactional context is open, or
        // use a query.
        // Simple way:
        List<com.cirt.cirt_backend.entity.ComplaintVote> votes = voteRepository.findAll()
                .stream().filter(v -> v.getReport().getId().equals(report.getId())).toList();

        int up = (int) votes.stream().filter(v -> v.getVoteType() == com.cirt.cirt_backend.enums.VoteType.UP).count();
        int down = (int) votes.stream().filter(v -> v.getVoteType() == com.cirt.cirt_backend.enums.VoteType.DOWN)
                .count();

        report.setScore(up - down);
        reportRepository.save(report);
    }

    public com.cirt.cirt_backend.dto.ReportResponse mapToResponse(Report report, String userId) {
        com.cirt.cirt_backend.enums.VoteType myVote = null;
        if (userId != null) {
            java.util.Optional<com.cirt.cirt_backend.entity.ComplaintVote> vote = report.getVotes().stream()
                    .filter(v -> v.getUserId().equals(userId)).findFirst();
            if (vote.isPresent()) {
                myVote = vote.get().getVoteType();
            }
        }

        long upvotes = report.getVotes().stream()
                .filter(v -> v.getVoteType() == com.cirt.cirt_backend.enums.VoteType.UP).count();
        long downvotes = report.getVotes().stream()
                .filter(v -> v.getVoteType() == com.cirt.cirt_backend.enums.VoteType.DOWN).count();

        return new com.cirt.cirt_backend.dto.ReportResponse(
                report.getId(),
                report.getTitle(),
                report.getDescription(),
                report.getCategory(),
                report.getPriority(),
                report.getStatus().name(),
                report.getUploadedBy(),
                report.getCreatedAt(),
                report.getFilePath(),
                upvotes,
                downvotes,
                report.getScore() != null ? report.getScore() : 0,
                myVote,
                report.getLatitude(),
                report.getLongitude(),
                report.getAddress(),
                report.getLandmark(),
                report.getArea(),
                report.getAssignedEmployee() != null ? report.getAssignedEmployee().getId() : null,
                report.getAssignedEmployee() != null ? report.getAssignedEmployee().getName() : null,
                report.getDepartment() != null ? report.getDepartment().getId() : null);
    }
}
