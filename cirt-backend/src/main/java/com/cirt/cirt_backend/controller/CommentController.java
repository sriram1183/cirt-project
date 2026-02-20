package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.entity.Comment;
import com.cirt.cirt_backend.entity.Report;
import com.cirt.cirt_backend.repository.CommentRepository;
import com.cirt.cirt_backend.repository.ReportRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentRepository commentRepository;
    private final ReportRepository reportRepository;

    public CommentController(CommentRepository commentRepository, ReportRepository reportRepository) {
        this.commentRepository = commentRepository;
        this.reportRepository = reportRepository;
    }

    @GetMapping
    public List<Comment> getComments(@RequestParam String reportId) {
        return commentRepository.findByReportIdOrderByCreatedAtAsc(reportId);
    }

    @PostMapping
    public Comment addComment(@RequestBody Map<String, String> payload, Authentication auth) {
        String reportId = payload.get("reportId");
        String text = payload.get("text");

        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        Comment comment = new Comment(text, auth.getName(), report);
        return commentRepository.save(comment);
    }
}
