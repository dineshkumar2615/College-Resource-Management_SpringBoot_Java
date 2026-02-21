package com.campus.rms.service;

import com.campus.rms.model.Booking;
import com.campus.rms.model.Resource;
import com.campus.rms.model.User;
import com.campus.rms.repository.BookingRepository;
import com.campus.rms.repository.ResourceRepository;
import com.campus.rms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatsService {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public Map<String, Object> getAdminStats(User currentUser) {
        List<Booking> allBookings = bookingRepository.findAll();

        // Status breakdown
        Map<String, Long> statusCount = allBookings.stream()
                .collect(Collectors.groupingBy(Booking::getStatus, Collectors.counting()));
        List<Map<String, Object>> statusBreakdown = statusCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        // Venue utilization (approved bookings by resource name)
        Map<String, Long> venueCount = allBookings.stream()
                .filter(b -> "Approved".equals(b.getStatus()))
                .collect(Collectors.groupingBy(b -> {
                    Resource r = resourceRepository.findById(b.getResourceId()).orElse(null);
                    return r != null ? r.getName() : "Unknown";
                }, Collectors.counting()));
        List<Map<String, Object>> venueUtilization = venueCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        // Department utilization
        Map<String, Long> deptCount = allBookings.stream()
                .filter(b -> b.getDepartment() != null)
                .collect(Collectors.groupingBy(Booking::getDepartment, Collectors.counting()));
        List<Map<String, Object>> deptUtilization = deptCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        return Map.of(
                "statusBreakdown", statusBreakdown,
                "venueUtilization", venueUtilization,
                "deptUtilization", deptUtilization);
    }

    public Map<String, Object> getStudentStats(User currentUser) {
        List<Booking> myBookings = bookingRepository.findByUserId(currentUser.getId());

        // Status breakdown
        Map<String, Long> statusCount = myBookings.stream()
                .collect(Collectors.groupingBy(Booking::getStatus, Collectors.counting()));
        List<Map<String, Object>> statusBreakdown = statusCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        // Most used venues
        Map<String, Long> venueCount = myBookings.stream()
                .collect(Collectors.groupingBy(b -> {
                    Resource r = resourceRepository.findById(b.getResourceId()).orElse(null);
                    return r != null ? r.getName() : "Unknown";
                }, Collectors.counting()));
        List<Map<String, Object>> mostUsedVenues = venueCount.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        Map<String, Object> totals = new HashMap<>();
        totals.put("events", myBookings.size());

        return Map.of(
                "totals", totals,
                "statusBreakdown", statusBreakdown,
                "mostUsedVenues", mostUsedVenues);
    }

    public Map<String, Object> getHodStats(User currentUser) {
        List<Booking> deptBookings = bookingRepository.findByDepartment(currentUser.getDepartment());

        // Status breakdown for department
        Map<String, Long> statusCount = deptBookings.stream()
                .collect(Collectors.groupingBy(Booking::getStatus, Collectors.counting()));
        List<Map<String, Object>> statusBreakdown = statusCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        // Faculty workload (bookings per coordinator)
        Map<String, Long> facultyCount = deptBookings.stream()
                .filter(b -> b.getCoordinatorId() != null)
                .collect(Collectors.groupingBy(b -> {
                    User u = userRepository.findById(b.getCoordinatorId()).orElse(null);
                    return u != null ? u.getName() : "Unknown";
                }, Collectors.counting()));
        List<Map<String, Object>> facultyWorkload = facultyCount.entrySet().stream()
                .map(e -> Map.of("_id", (Object) e.getKey(), "count", (Object) e.getValue()))
                .collect(Collectors.toList());

        return Map.of(
                "statusBreakdown", statusBreakdown,
                "facultyWorkload", facultyWorkload);
    }
}
