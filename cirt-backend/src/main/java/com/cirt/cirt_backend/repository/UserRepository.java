package com.cirt.cirt_backend.repository;

import com.cirt.cirt_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByEmail(String email);

    List<User> findByRole(String role);

    List<User> findByRoleAndDepartmentId(String role, String departmentId);
}
