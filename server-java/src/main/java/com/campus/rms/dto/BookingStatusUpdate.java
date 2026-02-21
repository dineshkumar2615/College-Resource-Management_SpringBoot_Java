package com.campus.rms.dto;

import lombok.Data;

@Data
public class BookingStatusUpdate {
    private String status;
    private String rejectionReason;
}
