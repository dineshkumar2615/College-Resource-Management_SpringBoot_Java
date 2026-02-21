package com.campus.rms.controller;

import com.campus.rms.dto.UserCreateRequest;
import com.campus.rms.model.User;
import com.campus.rms.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<?> getUsers(@AuthenticationPrincipal User user) {
        String role = user.getRole();
        if ("Admin".equals(role) || "Principal".equals(role)) {
            return ResponseEntity.ok(userService.getAllUsers(user));
        }
        return ResponseEntity.ok(userService.getFacultyForBooking(user));
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody UserCreateRequest req,
            @AuthenticationPrincipal User currentUser) {
        String role = currentUser.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        try {
            User created = userService.createUser(req, currentUser);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id,
            @AuthenticationPrincipal User currentUser) {
        String role = currentUser.getRole();
        if (!"Admin".equals(role) && !"Principal".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("msg", "Forbidden"));
        }
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok(Map.of("msg", "User deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("msg", e.getMessage()));
        }
    }
}
