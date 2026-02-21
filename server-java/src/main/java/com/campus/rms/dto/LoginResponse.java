package com.campus.rms.dto;

import com.campus.rms.model.User;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private UserDto user;

    @Data
    @AllArgsConstructor
    public static class UserDto {
        private String id;
        private String userId;
        private String name;
        private String email;
        private String role;
        private String designation;
        private String department;
        private String institute;
        private String phone;
        private String img;
    }

    public static UserDto fromUser(User user) {
        return new UserDto(
                user.getId(), user.getUserId(), user.getName(), user.getEmail(),
                user.getRole(), user.getDesignation(), user.getDepartment(),
                user.getInstitute(), user.getPhone(), user.getImg());
    }
}
