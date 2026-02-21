package com.campus.rms.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class BookingRequest {
    private String resourceId;
    private String purpose;
    private Instant startTime;
    private Instant endTime;
    private String forWhom;
    private String description;
    private String chiefGuest;
    private String department;
    private Integer expectedAttendees;
    private String coordinatorId;
}
