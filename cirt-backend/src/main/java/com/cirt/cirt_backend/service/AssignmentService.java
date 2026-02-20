package com.cirt.cirt_backend.service;

import com.cirt.cirt_backend.entity.Assignment;
import com.cirt.cirt_backend.entity.Report;
import com.cirt.cirt_backend.repository.AssignmentRepository;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.time.LocalDateTime;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ReportService reportService;

    public AssignmentService(AssignmentRepository assignmentRepository,
            ReportService reportService) {
        this.assignmentRepository = assignmentRepository;
        this.reportService = reportService;
    }

    @Transactional
    public Assignment assignReport(String reportId, String assignedTo, int daysToResolve) {

        Report report = reportService.getReportById(reportId);

        Assignment assignment = assignmentRepository
                .findByReport_Id(reportId)
                .orElse(new Assignment());

        assignment.setReport(report);
        assignment.setAssignedTo(assignedTo);
        assignment.setDueAt(LocalDateTime.now().plusDays(daysToResolve));

        report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);

        return assignmentRepository.save(assignment);
    }

    public Assignment getAssignmentByReportId(String reportId) {
        return assignmentRepository.findByReport_Id(reportId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
    }
}
