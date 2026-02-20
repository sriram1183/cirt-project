package com.cirt.cirt_backend.entity;

import com.cirt.cirt_backend.enums.VoteType;
import jakarta.persistence.*;

@Entity
@Table(name = "complaint_votes", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "report_id", "user_id" })
})
public class ComplaintVote {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "vote_type", nullable = false)
    private VoteType voteType;

    public ComplaintVote() {
    }

    public ComplaintVote(Report report, String userId, VoteType voteType) {
        this.report = report;
        this.userId = userId;
        this.voteType = voteType;
    }

    public String getId() {
        return id;
    }

    public Report getReport() {
        return report;
    }

    public void setReport(Report report) {
        this.report = report;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public VoteType getVoteType() {
        return voteType;
    }

    public void setVoteType(VoteType voteType) {
        this.voteType = voteType;
    }
}
