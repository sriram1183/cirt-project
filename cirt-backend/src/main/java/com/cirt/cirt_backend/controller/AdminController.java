package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.repository.ReportRepository;
import com.cirt.cirt_backend.repository.AssignmentRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ReportRepository reportRepository;
    private final AssignmentRepository assignmentRepository;

    public AdminController(ReportRepository reportRepository,
                           AssignmentRepository assignmentRepository) {
        this.reportRepository = reportRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboardStats() {

        Map<String, Object> stats = new HashMap<>();

        stats.put("totalReports", reportRepository.count());
        stats.put("assignedReports", assignmentRepository.count());

        return stats;
    }
}
