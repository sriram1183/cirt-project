package com.cirt.cirt_backend.repository;

import com.cirt.cirt_backend.entity.ComplaintVote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ComplaintVoteRepository extends JpaRepository<ComplaintVote, String> {
    Optional<ComplaintVote> findByReportIdAndUserId(String reportId, String userId);
}
