package com.campus.rms.service;

import com.campus.rms.dto.AnnouncementRequest;
import com.campus.rms.model.Announcement;
import com.campus.rms.model.Resource;
import com.campus.rms.model.User;
import com.campus.rms.repository.AnnouncementRepository;
import com.campus.rms.repository.ResourceRepository;
import com.campus.rms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final NotificationService notificationService;

    public List<Map<String, Object>> getActiveAnnouncements(User currentUser) {
        List<String> roles = List.of(currentUser.getRole(), "All");
        List<Announcement> announcements = announcementRepository.findActiveByTargetRoles(Instant.now(), roles);
        return announcements.stream()
                .sorted(Comparator.comparing(Announcement::getCreatedAt).reversed())
                .map(a -> enrichAnnouncement(a))
                .collect(Collectors.toList());
    }

    public Map<String, Object> createAnnouncement(AnnouncementRequest req, User currentUser) {
        Announcement announcement = new Announcement();
        announcement.setTitle(req.getTitle());
        announcement.setContent(req.getContent());
        announcement.setPriority(req.getPriority() != null ? req.getPriority() : "Info");
        announcement.setTargetRoles(req.getTargetRoles() != null ? req.getTargetRoles() : List.of("All"));
        announcement.setVenueId(req.getVenueId());
        announcement.setAuthorId(currentUser.getId());
        announcement.setExpiresAt(req.getExpiresAt());

        Announcement saved = announcementRepository.save(announcement);

        // Bulk-create notifications for target users
        List<String> targetRoles = announcement.getTargetRoles();
        List<User> targetUsers;
        if (targetRoles.contains("All")) {
            targetUsers = userRepository.findByInstitute(currentUser.getInstitute());
        } else {
            targetUsers = userRepository.findByRoleInAndInstitute(targetRoles, currentUser.getInstitute());
        }

        for (User user : targetUsers) {
            if (!user.getId().equals(currentUser.getId())) {
                notificationService.createAndSend(user.getId(),
                        "📢 " + announcement.getTitle(),
                        announcement.getContent(),
                        "Announcement");
            }
        }

        return enrichAnnouncement(saved);
    }

    public void deleteAnnouncement(String id) {
        announcementRepository.deleteById(id);
    }

    private Map<String, Object> enrichAnnouncement(Announcement a) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("_id", a.getId());
        map.put("id", a.getId());
        map.put("title", a.getTitle());
        map.put("content", a.getContent());
        map.put("priority", a.getPriority());
        map.put("targetRoles", a.getTargetRoles());
        map.put("expiresAt", a.getExpiresAt());
        map.put("createdAt", a.getCreatedAt());

        if (a.getVenueId() != null) {
            resourceRepository.findById(a.getVenueId()).ifPresent(r -> {
                Map<String, Object> venue = new HashMap<>();
                venue.put("_id", r.getId());
                venue.put("id", r.getId());
                venue.put("name", r.getName());
                map.put("venue", venue);
            });
        }

        if (a.getAuthorId() != null) {
            userRepository.findById(a.getAuthorId()).ifPresent(u -> {
                Map<String, Object> author = new HashMap<>();
                author.put("_id", u.getId());
                author.put("name", u.getName());
                map.put("author", author);
            });
        }

        return map;
    }
}
