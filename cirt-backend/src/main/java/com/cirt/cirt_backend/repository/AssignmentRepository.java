package com.cirt.cirt_backend.repository;

import com.cirt.cirt_backend.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, String> {
    Optional<Assignment> findByReport_Id(String reportId);

    List<Assignment> findByAssignedTo(String assignedTo);

    List<Assignment> findByAssignedToContainingIgnoreCase(String assignedTo);
}
