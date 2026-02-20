package com.cirt.cirt_backend.config;

import com.cirt.cirt_backend.entity.Department;
import com.cirt.cirt_backend.entity.User;
import com.cirt.cirt_backend.repository.DepartmentRepository;
import com.cirt.cirt_backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, DepartmentRepository departmentRepository,
            com.cirt.cirt_backend.repository.ReportRepository reportRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed Admin User
            if (userRepository.count() == 0) {
                User admin = new User(
                        "admin@cirt.com",
                        passwordEncoder.encode("admin123"),
                        "Admin User",
                        "ADMIN");
                userRepository.save(admin);
                System.out.println("✅ Default Admin User Created: admin@cirt.com / admin123");
            }

            // Seed Departments
            Department roadsDept = null;
            if (departmentRepository.count() == 0) {
                List<String> departmentNames = List.of(
                        "Roads",
                        "Sanitation",
                        "Water Supply",
                        "Street Lights",
                        "Drainage");

                for (String name : departmentNames) {
                    Department dept = new Department(name);
                    Department saved = departmentRepository.save(dept);
                    if (name.equals("Roads"))
                        roadsDept = saved;
                }
                System.out.println("✅ Departments Seeded: Roads, Sanitation, water Supply, Street Lights, Drainage");
            } else {
                roadsDept = departmentRepository.findByName("Roads").orElse(null);
            }

            // Seed Employee
            User employee = userRepository.findByEmail("employee02@cirt.com").orElse(null);
            if (employee == null) {
                employee = new User(
                        "employee02@cirt.com",
                        passwordEncoder.encode("emp02@123"),
                        "Sriram Bodla",
                        "EMPLOYEE");
                if (roadsDept != null)
                    employee.setDepartment(roadsDept);
                employee = userRepository.save(employee);
                System.out.println("✅ Sample Employee Created: employee02@cirt.com / emp02@123");
            }

            // Seed Report and Assignment
            if (reportRepository.count() == 0 && employee != null) {
                com.cirt.cirt_backend.entity.Report report = new com.cirt.cirt_backend.entity.Report();
                report.setTitle("Traffic Signal Not Working");
                report.setDescription("The traffic signal at Main St intersection is stuck on red.");
                report.setCategory(com.cirt.cirt_backend.enums.ComplaintCategory.STREETLIGHT);
                report.setPriority(com.cirt.cirt_backend.enums.Priority.HIGH);
                report.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);
                report.setAddress("Main St & 1st Ave");
                report.setLatitude(17.3850);
                report.setLongitude(78.4867);
                report.setAssignedEmployee(employee); // Direct assignment
                report.setUploadedBy("citizen@cirt.com");
                if (roadsDept != null)
                    report.setDepartment(roadsDept);

                reportRepository.save(report);
                System.out.println("✅ Sample Report Created and Assigned to employee02");
            }

            // Seed Employee 03
            User emp03 = userRepository.findByEmail("employee03@cirt.com").orElse(null);
            if (emp03 == null) {
                emp03 = new User(
                        "employee03@cirt.com",
                        passwordEncoder.encode("emp03@123"),
                        "Ravi Kumar",
                        "EMPLOYEE");
                // Assign to Sanitation Dept (if exists) or Roads
                Department sanitation = departmentRepository.findByName("Sanitation").orElse(roadsDept);
                if (sanitation != null)
                    emp03.setDepartment(sanitation);
                emp03 = userRepository.save(emp03);
            }

            // Seed Report for Employee 03
            if (reportRepository.findByAssignedEmployeeId(emp03.getId()).isEmpty()) {
                com.cirt.cirt_backend.entity.Report r2 = new com.cirt.cirt_backend.entity.Report();
                r2.setTitle("Garbage Overflow at Market");
                r2.setDescription("Huge pile of garbage not collected for 3 days.");
                r2.setCategory(com.cirt.cirt_backend.enums.ComplaintCategory.GARBAGE);
                r2.setPriority(com.cirt.cirt_backend.enums.Priority.MEDIUM);
                r2.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);
                r2.setAddress("Market Road, City Centre");
                r2.setLatitude(17.3900);
                r2.setLongitude(78.4900);
                r2.setAssignedEmployee(emp03);
                r2.setUploadedBy("citizen@cirt.com");
                if (emp03.getDepartment() != null)
                    r2.setDepartment(emp03.getDepartment());
                reportRepository.save(r2);
                System.out.println("✅ Sample Report Created and Assigned to employee03");
            }

            // Seed Employee 04
            User emp04 = userRepository.findByEmail("employee04@cirt.com").orElse(null);
            if (emp04 == null) {
                emp04 = new User(
                        "employee04@cirt.com",
                        passwordEncoder.encode("emp04@123"),
                        "Priya Singh",
                        "EMPLOYEE");
                // Assign to Water Dept
                Department water = departmentRepository.findByName("Water Supply").orElse(roadsDept);
                if (water != null)
                    emp04.setDepartment(water);
                emp04 = userRepository.save(emp04);
            }

            // Seed Report for Employee 04
            if (reportRepository.findByAssignedEmployeeId(emp04.getId()).isEmpty()) {
                com.cirt.cirt_backend.entity.Report r3 = new com.cirt.cirt_backend.entity.Report();
                r3.setTitle("Pipeline Leakage");
                r3.setDescription("Water pipeline leaking near the park entrance.");
                r3.setCategory(com.cirt.cirt_backend.enums.ComplaintCategory.WATER);
                r3.setPriority(com.cirt.cirt_backend.enums.Priority.HIGH);
                r3.setStatus(com.cirt.cirt_backend.enums.ReportStatus.ASSIGNED);
                r3.setAddress("Public Park, Sector 4");
                r3.setLatitude(17.4000);
                r3.setLongitude(78.5000);
                r3.setAssignedEmployee(emp04);
                r3.setUploadedBy("citizen@cirt.com");
                if (emp04.getDepartment() != null)
                    r3.setDepartment(emp04.getDepartment());
                reportRepository.save(r3);
                System.out.println("✅ Sample Report Created and Assigned to employee04");
            }
        };
    }
}
