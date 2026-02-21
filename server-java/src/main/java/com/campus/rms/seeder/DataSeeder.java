package com.campus.rms.seeder;

import com.campus.rms.model.*;
import com.campus.rms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

        private final UserRepository userRepository;
        private final ResourceRepository resourceRepository;
        private final BookingRepository bookingRepository;
        private final ComplaintRepository complaintRepository;
        private final AnnouncementRepository announcementRepository;
        private final PasswordEncoder passwordEncoder;
        private final Random random = new Random();

        @Override
        public void run(String... args) {
                // Only seed if users collection is empty
                if (userRepository.count() > 0) {
                        System.out.println("Database already seeded. Skipping...");
                        return;
                }

                System.out.println("Seeding database with Cleaned & Unified Data...");

                seedInstitute("KSRCT");
                seedInstitute("KSRCE");

                System.out.println("Database seeding complete!");
        }

        private void seedInstitute(String institute) {
                String baseDomain = institute.toLowerCase() + ".in";
                String defaultPassword = "123456";

                // Admin
                User admin = createUser("ADM_" + institute, "Admin " + institute, "admin@" + baseDomain,
                                defaultPassword, "9000000001", "Admin", "Administrator", null, institute, "Male", null,
                                null);

                // Principal
                User principal = createUser("PRI_" + institute, "Principal " + institute, "principal@" + baseDomain,
                                defaultPassword, "9000000002", "Principal", "Principal", null, institute, "Male", null,
                                null);

                String[] departments = { "IT", "CSE", "Mech", "Electrical", "Civil" };

                List<User> facultyList = new ArrayList<>();
                List<User> studentList = new ArrayList<>();

                for (String dept : departments) {
                        String deptCode = dept.toLowerCase();
                        // HOD
                        User hod = createUser("HOD_" + dept + "_" + institute, dept + " HOD " + institute,
                                        deptCode + "hod@" + baseDomain,
                                        defaultPassword, "910000" + Math.abs((dept + institute).hashCode() % 10000),
                                        "Faculty", "HOD", dept, institute, "Male", null, null);
                        facultyList.add(hod);

                        // 4 Faculty members
                        for (int i = 1; i <= 4; i++) {
                                User fac = createUser("FAC_" + dept + "_" + institute + "_" + i,
                                                dept + " Faculty " + i + " " + institute,
                                                deptCode + "fac" + i + "@" + baseDomain,
                                                defaultPassword,
                                                "920000" + Math.abs((dept + institute + i).hashCode() % 10000),
                                                "Faculty", "Assistant Professor", dept, institute,
                                                i % 2 == 0 ? "Female" : "Male", null, null);
                                facultyList.add(fac);
                        }

                        // 5 Students
                        for (int i = 1; i <= 5; i++) {
                                User stu = createUser("STU_" + dept + "_" + institute + "_" + i,
                                                dept + " Student " + i + " " + institute,
                                                deptCode + "stu" + i + "@" + baseDomain,
                                                defaultPassword,
                                                "930000" + Math.abs((dept + institute + i).hashCode() % 10000),
                                                "Student", "Student", dept, institute, i % 2 == 0 ? "Female" : "Male",
                                                (i % 4) + 1,
                                                "2022-2026");
                                studentList.add(stu);
                        }
                }

                // Resources - Deduplicated seeding check
                List<Resource> resources = new ArrayList<>();
                addResourceIfMissing("Main Auditorium", "Hall", institute, 500, "Grand auditorium for mega events",
                                resources);
                addResourceIfMissing("Digital Seminar Hall", "Hall", institute, 120, "AC hall with high-end projector",
                                resources);
                addResourceIfMissing("Innovation Lab", "Lab", institute, 40, "IoT and Robotics experimentation lab",
                                resources);
                addResourceIfMissing("Cloud Computing Lab", "Lab", institute, 60, "Lab with AWS and Azure access",
                                resources);
                addResourceIfMissing("Executive Board Room", "Venue", institute, 20,
                                "High-level meetings and interviews", resources);
                addResourceIfMissing("Open Amphitheatre", "Venue", institute, 1000, "Outdoor venue for cultural events",
                                resources);
                addResourceIfMissing("Central Library Hub", "Library", institute, 300,
                                "Quiet zone for research and study", resources);
                addResourceIfMissing("Smart Classroom 101", "Classroom", institute, 60,
                                "Equipped with interactive smart board", resources);
                addResourceIfMissing("Indoor Sports Arena", "Sports", institute, 200,
                                "Main indoor court for Badminton/TT", resources);

                // Sample Bookings
                for (int i = 0; i < 10; i++) {
                        User student = studentList.get(random.nextInt(studentList.size()));
                        User faculty = facultyList.get(random.nextInt(facultyList.size()));
                        Resource res = resources.get(random.nextInt(resources.size()));

                        Booking booking = new Booking();
                        booking.setResourceId(res.getId());
                        booking.setUserId(student.getUserId());
                        booking.setCoordinatorId(faculty.getUserId());
                        booking.setDepartment(student.getDepartment());
                        booking.setPurpose("Project Meeting " + (i + 1));
                        booking.setStartTime(Instant.now().plus(i + 1, ChronoUnit.DAYS)); // Offset for validity
                        booking.setEndTime(Instant.now().plus(i + 1, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS));
                        booking.setForWhom("Students of " + student.getDepartment());
                        booking.setExpectedAttendees(20 + random.nextInt(30));
                        booking.setStatus(i % 3 == 0 ? "Approved" : "Pending Faculty");
                        bookingRepository.save(booking);
                }

                seedAnnouncements(institute, principal.getUserId());
        }

        private void seedAnnouncements(String institute, String principalId) {
                Announcement a1 = new Announcement();
                a1.setTitle("Annual Cultural Meet 2024");
                a1.setContent("The annual cultural meet is scheduled for next month. All coordinators are requested to register.");
                a1.setPriority("Important");
                a1.setTargetRoles(Arrays.asList("All"));
                a1.setAuthorId(principalId);
                a1.setInstitute(institute);
                a1.setExpiresAt(Instant.now().plus(30, ChronoUnit.DAYS));
                announcementRepository.save(a1);
        }

        private User createUser(String userId, String name, String email, String password,
                        String phone, String role, String designation, String department, String institute,
                        String gender, Integer year, String batch) {
                User user = new User();
                user.setUserId(userId);
                user.setName(name);
                // FORCE .in TLD for institutional consistency
                String cleanedEmail = email.replace(".edu", ".in");
                user.setEmail(cleanedEmail);
                user.setPassword(passwordEncoder.encode(password));
                user.setPhone(phone);
                user.setRole(role);
                user.setDesignation(designation);
                user.setDepartment(department);
                user.setInstitute(institute);
                user.setGender(gender);
                user.setYear(year);
                user.setBatch(batch);
                return userRepository.save(user);
        }

        private void addResourceIfMissing(String name, String type, String institute, int capacity, String desc,
                        List<Resource> list) {
                if (!resourceRepository.findByNameAndInstitute(name, institute).isEmpty())
                        return;

                Resource r = new Resource();
                r.setName(name);
                r.setType(type);
                r.setInstitute(institute);
                r.setCapacity(capacity);
                r.setDescription(desc);
                r.setMaintenancePeriods(new ArrayList<>());
                list.add(resourceRepository.save(r));
        }
}
