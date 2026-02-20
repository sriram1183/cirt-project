package com.cirt.cirt_backend.repository;

import com.cirt.cirt_backend.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, String> {
    List<Report> findByUploadedBy(String uploadedBy);

    List<Report> findByDepartmentId(String departmentId);

    List<Report> findByAssignedEmployeeId(String assignedEmployeeId);

    @org.springframework.data.jpa.repository.Query(value = "SELECT * FROM reports r WHERE r.latitude IS NOT NULL AND r.longitude IS NOT NULL AND r.uploaded_by != :userId AND (6371 * acos(cos(radians(:lat)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(r.latitude)))) < :radius ORDER BY (6371 * acos(cos(radians(:lat)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(r.latitude)))) ASC", nativeQuery = true)
    List<Report> findNearbyReports(@org.springframework.data.repository.query.Param("lat") Double lat,
            @org.springframework.data.repository.query.Param("lng") Double lng,
            @org.springframework.data.repository.query.Param("radius") Double radius,
            @org.springframework.data.repository.query.Param("userId") String userId);

}
