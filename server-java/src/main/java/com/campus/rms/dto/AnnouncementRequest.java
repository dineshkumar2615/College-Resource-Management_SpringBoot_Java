package com.campus.rms.dto;

import lombok.Data;
import java.time.Instant;
import java.util.List;

@Data
public class AnnouncementRequest {
    private String title;
    private String content;
    private String priority;
    private List<String> targetRoles;
    private String venueId;
    private Instant expiresAt;
}
