package com.campus.rms.dto;

import lombok.Data;

@Data
public class ComplaintRequest {
    private String resourceId;
    private String description;
}
