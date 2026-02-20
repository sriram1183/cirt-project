package com.cirt.cirt_backend.controller;

import com.cirt.cirt_backend.dto.RegisterRequest;
import com.cirt.cirt_backend.entity.Department;
import com.cirt.cirt_backend.entity.User;
import com.cirt.cirt_backend.repository.DepartmentRepository;
import com.cirt.cirt_backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(org.springframework.security.core.Authentication authentication) {
        // Since this endpoint is authenticated, 'authentication' will be populated if
        // creds are valid.
        String role = authentication.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(role);
    }

    // Public endpoint: Only allows creating USER role
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already in use");
        }

        User user = new User(
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                request.getName(),
                "USER" // Force role to USER
        );
        userRepository.save(user);

        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/create-user")
    public ResponseEntity<String> createUser(@RequestBody RegisterRequest request) {
        System.out.println("DEBUG: createUser hit with email: " + request.getEmail());
        System.out.println("DEBUG: Name: " + request.getName());
        System.out.println("DEBUG: Role: " + request.getRole());
        System.out.println("DEBUG: DepartmentId: " + request.getDepartmentId());

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            System.out.println("DEBUG: Email already in use: " + request.getEmail());
            return ResponseEntity.badRequest().body("Email already in use");
        }

        String role = request.getRole() != null ? request.getRole().toUpperCase() : "USER";

        // For EMPLOYEE role, departmentId is mandatory
        if ("EMPLOYEE".equals(role) && (request.getDepartmentId() == null || request.getDepartmentId().isEmpty())) {
            return ResponseEntity.badRequest().body("Department is required for employees");
        }

        try {
            User user = new User(
                    request.getEmail(),
                    passwordEncoder.encode(request.getPassword()),
                    request.getName(),
                    role);

            // Set department if provided (mandatory for employees)
            if (request.getDepartmentId() != null && !request.getDepartmentId().isEmpty()) {
                Department dept = departmentRepository.findById(request.getDepartmentId())
                        .orElseThrow(() -> new RuntimeException("Department not found"));
                user.setDepartment(dept);
            }

            userRepository.save(user);
            System.out.println("DEBUG: User created successfully: " + request.getEmail());
            return ResponseEntity.ok("User created successfully");
        } catch (Exception e) {
            System.out.println("DEBUG: Error saving user: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}
