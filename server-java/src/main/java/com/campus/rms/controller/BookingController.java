package com.campus.rms.controller;

import com.campus.rms.dto.BookingRequest;
import com.campus.rms.dto.BookingStatusUpdate;
import com.campus.rms.model.User;
import com.campus.rms.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<?> getBookings(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(bookingService.getBookings(user));
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest req,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(bookingService.createBooking(req, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBooking(@PathVariable String id,
            @RequestBody BookingStatusUpdate update,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(bookingService.updateBookingStatus(id, update, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }

    @PutMapping("/{id}/nudge")
    public ResponseEntity<?> nudgeBooking(@PathVariable String id,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        try {
            return ResponseEntity.ok(bookingService.nudgeBooking(id, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }
}
