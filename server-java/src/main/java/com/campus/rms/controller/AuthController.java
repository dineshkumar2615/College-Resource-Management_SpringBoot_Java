package com.campus.rms.controller;

import com.campus.rms.dto.LoginRequest;
import com.campus.rms.dto.LoginResponse;
import com.campus.rms.model.User;
import com.campus.rms.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("msg", e.getMessage()));
        }
    }

    @GetMapping("/user")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal User user) {
        if (user == null)
            return ResponseEntity.status(401).body(Map.of("msg", "Unauthorized"));
        return ResponseEntity.ok(authService.getCurrentUser(user));
    }
}
