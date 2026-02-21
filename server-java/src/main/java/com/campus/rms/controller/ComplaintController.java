package com.campus.rms.controller;

import com.campus.rms.dto.ComplaintRequest;
import com.campus.rms.model.User;
import com.campus.rms.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;

    @GetMapping
    public ResponseEntity<?> getComplaints(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(complaintService.getComplaints(user));
    }

    @PostMapping
    public ResponseEntity<?> createComplaint(@RequestBody ComplaintRequest req,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(complaintService.createComplaint(req, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateComplaint(@PathVariable String id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        String role = user.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        return ResponseEntity.ok(complaintService.updateStatus(id, body.get("status")));
    }
}
