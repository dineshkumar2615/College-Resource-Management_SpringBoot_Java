package com.campus.rms.dto;

import lombok.Data;

@Data
public class ResourceRequest {
    private String name;
    private String type;
    private String institute;
    private Integer capacity;
    private String description;
}
