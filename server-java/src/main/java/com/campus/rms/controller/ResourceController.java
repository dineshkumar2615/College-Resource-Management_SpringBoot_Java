package com.campus.rms.controller;

import com.campus.rms.dto.MaintenanceRequest;
import com.campus.rms.dto.ResourceRequest;
import com.campus.rms.model.User;
import com.campus.rms.service.ResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceService resourceService;

    @GetMapping
    public ResponseEntity<?> getResources(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false) Integer expectedAttendees) {

        Instant start = startTime != null ? Instant.parse(startTime) : null;
        Instant end = endTime != null ? Instant.parse(endTime) : null;

        return ResponseEntity.ok(resourceService.getResources(user, start, end, expectedAttendees));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getResource(@PathVariable String id) {
        try {
            return ResponseEntity.ok(resourceService.getById(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<?> createResource(@RequestBody ResourceRequest req,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        return ResponseEntity.ok(resourceService.createResource(req));
    }

    @PutMapping("/{id}/maintenance")
    public ResponseEntity<?> scheduleMaintenance(@PathVariable String id,
            @RequestBody MaintenanceRequest req,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        try {
            return ResponseEntity.ok(resourceService.scheduleMaintenance(id, req, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResource(@PathVariable String id,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        try {
            resourceService.deleteResource(id);
            return ResponseEntity.ok(Map.of("msg", "Resource deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }
}
