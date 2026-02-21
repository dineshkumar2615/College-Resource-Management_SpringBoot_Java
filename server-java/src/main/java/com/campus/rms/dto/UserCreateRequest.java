package com.campus.rms.dto;

import lombok.Data;

@Data
public class UserCreateRequest {
    private String userId;
    private String name;
    private String email;
    private String password;
    private String phone;
    private String role;
    private String designation;
    private String department;
    private String institute;
    private String gender;
    private Integer year;
    private String batch;
}
