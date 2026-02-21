package com.campus.rms.controller;

import com.campus.rms.model.User;
import com.campus.rms.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping("/admin")
    public ResponseEntity<?> getAdminStats(@AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        return ResponseEntity.ok(statsService.getAdminStats(user));
    }

    @GetMapping("/student")
    public ResponseEntity<?> getStudentStats(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(statsService.getStudentStats(user));
    }

    @GetMapping("/hod")
    public ResponseEntity<?> getHodStats(@AuthenticationPrincipal User user) {
        if (!"HOD".equals(user.getDesignation())) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        return ResponseEntity.ok(statsService.getHodStats(user));
    }
}
