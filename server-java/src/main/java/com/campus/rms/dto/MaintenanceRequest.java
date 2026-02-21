package com.campus.rms.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class MaintenanceRequest {
    private Instant start;
    private Instant end;
    private String reason;
}
