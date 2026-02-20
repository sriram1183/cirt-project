package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.entity.Assignment;
import com.cirt.cirt_backend.service.AssignmentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    public Assignment assignReport(
            @RequestParam String reportId,
            @RequestParam String assignedTo,
            @RequestParam int days) {

        return assignmentService.assignReport(reportId, assignedTo, days);
    }

    @GetMapping("/{reportId}")
    public Assignment getAssignment(@PathVariable String reportId) {
        return assignmentService.getAssignmentByReportId(reportId);
    }
}
