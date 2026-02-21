package com.campus.rms.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private String phone;

    private String img;

    private String role; // Admin, Faculty, Student, Principal

    private String designation; // HOD, Principal, Director, etc.

    private String department;

    private String institute; // KSRCT or KSRCE

    private String gender;
    private Integer year; // Academic Year (1, 2, 3, 4)
    private String batch; // e.g., 2022-2026

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
