package com.campus.rms.controller;

import com.campus.rms.dto.AnnouncementRequest;
import com.campus.rms.model.User;
import com.campus.rms.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;

    @GetMapping("/active")
    public ResponseEntity<?> getActiveAnnouncements(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(announcementService.getActiveAnnouncements(user));
    }

    @PostMapping
    public ResponseEntity<?> createAnnouncement(@RequestBody AnnouncementRequest req,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        return ResponseEntity.ok(announcementService.createAnnouncement(req, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAnnouncement(@PathVariable String id,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok(Map.of("msg", "Deleted"));
    }
}
