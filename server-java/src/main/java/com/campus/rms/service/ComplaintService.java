package com.campus.rms.service;

import com.campus.rms.dto.ComplaintRequest;
import com.campus.rms.model.Complaint;
import com.campus.rms.model.Resource;
import com.campus.rms.model.User;
import com.campus.rms.repository.ComplaintRepository;
import com.campus.rms.repository.ResourceRepository;
import com.campus.rms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public Map<String, Object> createComplaint(ComplaintRequest req, User currentUser) {
        Complaint complaint = new Complaint();
        complaint.setUserId(currentUser.getId());
        complaint.setResourceId(req.getResourceId());
        complaint.setDescription(req.getDescription());
        complaint.setStatus("Pending");
        complaint.setDate(Instant.now());
        return enrichComplaint(complaintRepository.save(complaint));
    }

    public List<Map<String, Object>> getComplaints(User currentUser) {
        List<Complaint> complaints;
        if ("Admin".equals(currentUser.getRole()) || "Principal".equals(currentUser.getRole())) {
            complaints = complaintRepository.findAllByOrderByCreatedAtDesc();
        } else {
            complaints = complaintRepository.findByUserId(currentUser.getId());
        }
        return complaints.stream().map(this::enrichComplaint).collect(Collectors.toList());
    }

    public Map<String, Object> updateStatus(String id, String status) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint.setStatus(status);
        return enrichComplaint(complaintRepository.save(complaint));
    }

    private Map<String, Object> enrichComplaint(Complaint c) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("_id", c.getId());
        map.put("id", c.getId());
        map.put("description", c.getDescription());
        map.put("status", c.getStatus());
        map.put("date", c.getDate());
        map.put("createdAt", c.getCreatedAt());

        if (c.getResourceId() != null) {
            resourceRepository.findById(c.getResourceId()).ifPresent(r -> {
                Map<String, Object> res = new HashMap<>();
                res.put("_id", r.getId());
                res.put("name", r.getName());
                map.put("resource", res);
            });
        }

        if (c.getUserId() != null) {
            userRepository.findById(c.getUserId()).ifPresent(u -> {
                Map<String, Object> usr = new HashMap<>();
                usr.put("_id", u.getId());
                usr.put("name", u.getName());
                usr.put("department", u.getDepartment());
                map.put("user", usr);
            });
        }

        return map;
    }
}
