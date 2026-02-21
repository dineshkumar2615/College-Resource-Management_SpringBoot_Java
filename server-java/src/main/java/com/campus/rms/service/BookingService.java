package com.campus.rms.service;

import com.campus.rms.dto.BookingRequest;
import com.campus.rms.dto.BookingStatusUpdate;
import com.campus.rms.model.Booking;
import com.campus.rms.model.Resource;
import com.campus.rms.model.User;
import com.campus.rms.repository.BookingRepository;
import com.campus.rms.repository.ResourceRepository;
import com.campus.rms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public Map<String, Object> createBooking(BookingRequest req, User currentUser) {
        Resource resource = resourceRepository.findById(req.getResourceId())
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        // Check for conflicts with 15-minute buffer
        Instant bufferStart = req.getStartTime().minus(15, ChronoUnit.MINUTES);
        Instant bufferEnd = req.getEndTime().plus(15, ChronoUnit.MINUTES);
        List<Booking> conflicts = bookingRepository.findConflictingBookings(
                req.getResourceId(), bufferStart, bufferEnd);

        if (!conflicts.isEmpty()) {
            throw new RuntimeException("Resource is already booked during this time (including 15-minute buffer)");
        }

        Booking booking = new Booking();
        booking.setResourceId(req.getResourceId());
        booking.setUserId(currentUser.getId());
        booking.setPurpose(req.getPurpose());
        booking.setStartTime(req.getStartTime());
        booking.setEndTime(req.getEndTime());
        booking.setForWhom(req.getForWhom());
        booking.setDescription(req.getDescription());
        booking.setChiefGuest(req.getChiefGuest());
        booking.setDepartment(currentUser.getDepartment());
        booking.setExpectedAttendees(req.getExpectedAttendees());
        booking.setCoordinatorId(req.getCoordinatorId());
        booking.setBookedAt(Instant.now());
        booking.setIsNudged(false);

        // Determine initial status based on role
        String role = currentUser.getRole();
        if ("Admin".equals(role) || "Principal".equals(role)) {
            booking.setStatus("Approved");
            Booking saved = bookingRepository.save(booking);
            return enrichBooking(saved);
        } else if ("Faculty".equals(role)) {
            // Check if HOD exists in department
            List<User> hods = userRepository.findByDesignationAndDepartmentAndInstitute(
                    "HOD", currentUser.getDepartment(), currentUser.getInstitute());
            if (!hods.isEmpty()) {
                booking.setStatus("Pending HOD");
                Booking saved = bookingRepository.save(booking);
                // Notify HOD
                for (User hod : hods) {
                    notificationService.createAndSend(hod.getId(), "New Booking Request",
                            currentUser.getName() + " has submitted a booking for " + resource.getName() + " — "
                                    + req.getPurpose(),
                            "Booking");
                }
                return enrichBooking(saved);
            } else {
                booking.setStatus("Pending Admin");
                Booking saved = bookingRepository.save(booking);
                notifyAdmins(currentUser.getInstitute(), "New Booking Request",
                        currentUser.getName() + " has submitted a booking for " + resource.getName() + " — "
                                + req.getPurpose());
                return enrichBooking(saved);
            }
        } else {
            // Student
            booking.setStatus("Pending Faculty");
            Booking saved = bookingRepository.save(booking);
            // Notify coordinator
            if (req.getCoordinatorId() != null) {
                userRepository.findById(req.getCoordinatorId())
                        .ifPresent(coordinator -> notificationService.createAndSend(coordinator.getId(),
                                "New Booking Request",
                                currentUser.getName() + " has submitted a booking for " + resource.getName() + " — "
                                        + req.getPurpose() + ". Your approval is required.",
                                "Booking"));
            }
            return enrichBooking(saved);
        }
    }

    public List<Map<String, Object>> getBookings(User currentUser) {
        List<Booking> bookings;
        String role = currentUser.getRole();

        if ("Admin".equals(role) || "Principal".equals(role)) {
            bookings = bookingRepository.findAll();
        } else if ("Faculty".equals(role)) {
            // Own bookings + coordinator bookings + HOD bookings
            Set<String> ids = new HashSet<>();
            List<Booking> all = new ArrayList<>();

            bookingRepository.findByUserId(currentUser.getId()).forEach(b -> {
                if (ids.add(b.getId()))
                    all.add(b);
            });
            bookingRepository.findByCoordinatorId(currentUser.getId()).forEach(b -> {
                if (ids.add(b.getId()))
                    all.add(b);
            });

            if ("HOD".equals(currentUser.getDesignation())) {
                bookingRepository.findByDepartment(currentUser.getDepartment()).forEach(b -> {
                    if (ids.add(b.getId()))
                        all.add(b);
                });
            }
            bookings = all;
        } else {
            // Student: own bookings only
            bookings = bookingRepository.findByUserId(currentUser.getId());
        }

        return bookings.stream().map(this::enrichBooking).collect(Collectors.toList());
    }

    public Map<String, Object> updateBookingStatus(String bookingId, BookingStatusUpdate update, User currentUser) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Resource resource = resourceRepository.findById(booking.getResourceId()).orElse(null);
        String resourceName = resource != null ? resource.getName() : "Unknown Resource";

        String newStatus = update.getStatus();
        String currentStatus = booking.getStatus();

        if ("Approved".equals(newStatus)) {
            // Determine next step in chain
            if ("Pending Faculty".equals(currentStatus)) {
                booking.setFacultyApprovedById(currentUser.getId());
                // Check if HOD exists
                User bookingUser = userRepository.findById(booking.getUserId()).orElse(null);
                String dept = bookingUser != null ? bookingUser.getDepartment() : currentUser.getDepartment();
                List<User> hods = userRepository.findByDesignationAndDepartmentAndInstitute(
                        "HOD", dept, currentUser.getInstitute());
                if (!hods.isEmpty()) {
                    booking.setStatus("Pending HOD");
                    for (User hod : hods) {
                        notificationService.createAndSend(hod.getId(), "Booking Forwarded",
                                "A booking for " + resourceName + " has been forwarded to you for HOD approval.",
                                "Booking");
                    }
                } else {
                    booking.setStatus("Pending Admin");
                    notifyAdmins(currentUser.getInstitute(), "Booking Awaiting Approval",
                            "A booking for " + resourceName + " is awaiting your approval.");
                }
            } else if ("Pending HOD".equals(currentStatus)) {
                booking.setHodApprovedById(currentUser.getId());
                booking.setStatus("Pending Admin");
                notifyAdmins(currentUser.getInstitute(), "Booking Awaiting Approval",
                        "A booking for " + resourceName + " is awaiting your approval.");
            } else if ("Pending Admin".equals(currentStatus)) {
                booking.setStatus("Approved");
                notificationService.createAndSend(booking.getUserId(), "Booking Approved! 🎉",
                        "Your booking for " + resourceName + " has been approved!", "Booking");
            }
        } else if ("Rejected".equals(newStatus)) {
            booking.setStatus("Rejected");
            booking.setRejectionReason(update.getRejectionReason());
            notificationService.createAndSend(booking.getUserId(), "Booking Rejected",
                    "Your booking for " + resourceName + " was rejected. Reason: " + update.getRejectionReason(),
                    "Booking");
        }

        booking.setIsNudged(false);
        return enrichBooking(bookingRepository.save(booking));
    }

    public Map<String, Object> nudgeBooking(String bookingId, User currentUser) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Resource resource = resourceRepository.findById(booking.getResourceId()).orElse(null);
        String resourceName = resource != null ? resource.getName() : "Unknown Resource";

        booking.setIsNudged(true);
        bookingRepository.save(booking);

        // Notify the pending approver
        String status = booking.getStatus();
        if ("Pending Faculty".equals(status) && booking.getCoordinatorId() != null) {
            notificationService.createAndSend(booking.getCoordinatorId(), "⚡ Action Required",
                    "A booking for " + resourceName + " is waiting for your approval. Please review it.", "Booking");
        } else if ("Pending HOD".equals(status)) {
            User bookingUser = userRepository.findById(booking.getUserId()).orElse(null);
            String dept = bookingUser != null ? bookingUser.getDepartment() : "";
            List<User> hods = userRepository.findByDesignationAndDepartmentAndInstitute(
                    "HOD", dept, currentUser.getInstitute());
            for (User hod : hods) {
                notificationService.createAndSend(hod.getId(), "⚡ Action Required",
                        "A booking for " + resourceName + " is waiting for your HOD approval.", "Booking");
            }
        } else if ("Pending Admin".equals(status)) {
            notifyAdmins(currentUser.getInstitute(), "⚡ Action Required",
                    "A booking for " + resourceName + " is waiting for admin approval.");
        }

        return enrichBooking(booking);
    }

    private void notifyAdmins(String institute, String title, String message) {
        List<User> admins = userRepository.findByRoleInAndInstitute(
                List.of("Admin", "Principal"), institute);
        for (User admin : admins) {
            notificationService.createAndSend(admin.getId(), title, message, "Booking");
        }
    }

    private Map<String, Object> enrichBooking(Booking booking) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("_id", booking.getId());
        map.put("id", booking.getId());
        map.put("purpose", booking.getPurpose());
        map.put("startTime", booking.getStartTime());
        map.put("endTime", booking.getEndTime());
        map.put("status", booking.getStatus());
        map.put("isNudged", booking.getIsNudged());
        map.put("rejectionReason", booking.getRejectionReason());
        map.put("cancellationReason", booking.getCancellationReason());
        map.put("forWhom", booking.getForWhom());
        map.put("description", booking.getDescription());
        map.put("chiefGuest", booking.getChiefGuest());
        map.put("department", booking.getDepartment());
        map.put("expectedAttendees", booking.getExpectedAttendees());
        map.put("bookedAt", booking.getBookedAt());
        map.put("createdAt", booking.getCreatedAt());

        // Populate resource
        if (booking.getResourceId() != null) {
            resourceRepository.findById(booking.getResourceId()).ifPresent(r -> {
                Map<String, Object> res = new HashMap<>();
                res.put("_id", r.getId());
                res.put("id", r.getId());
                res.put("name", r.getName());
                res.put("type", r.getType());
                res.put("capacity", r.getCapacity());
                map.put("resource", res);
            });
        }

        // Populate user
        if (booking.getUserId() != null) {
            userRepository.findById(booking.getUserId()).ifPresent(u -> {
                Map<String, Object> usr = new HashMap<>();
                usr.put("_id", u.getId());
                usr.put("id", u.getId());
                usr.put("name", u.getName());
                usr.put("email", u.getEmail());
                usr.put("department", u.getDepartment());
                usr.put("role", u.getRole());
                map.put("user", usr);
            });
        }

        // Populate coordinator
        if (booking.getCoordinatorId() != null) {
            userRepository.findById(booking.getCoordinatorId()).ifPresent(c -> {
                Map<String, Object> coord = new HashMap<>();
                coord.put("_id", c.getId());
                coord.put("id", c.getId());
                coord.put("name", c.getName());
                map.put("coordinator", coord);
            });
        }

        return map;
    }
}
