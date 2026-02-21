package com.campus.rms.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DBRef;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bookings")
public class Booking {

    @Id
    private String id;

    private String resourceId;
    private String userId;
    private String coordinatorId;
    private String facultyApprovedById;
    private String hodApprovedById;

    private String purpose;
    private Instant startTime;
    private Instant endTime;
    private String forWhom;
    private String description;
    private String chiefGuest;
    private String department;
    private Integer expectedAttendees;

    // Pending Faculty, Pending HOD, Pending Admin, Approved, Rejected, Cancelled
    private String status = "Pending Faculty";

    private Boolean isNudged = false;
    private String rejectionReason;
    private String cancellationReason;
    private Instant bookedAt = Instant.now();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
