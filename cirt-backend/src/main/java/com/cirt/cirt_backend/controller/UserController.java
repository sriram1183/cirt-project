package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.entity.User;
import com.cirt.cirt_backend.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/employees")
    public List<User> getEmployees(@RequestParam(required = false) String departmentId) {
        if (departmentId != null && !departmentId.isEmpty()) {
            return userRepository.findByRoleAndDepartmentId("EMPLOYEE", departmentId);
        }
        return userRepository.findByRole("EMPLOYEE");
    }
}
