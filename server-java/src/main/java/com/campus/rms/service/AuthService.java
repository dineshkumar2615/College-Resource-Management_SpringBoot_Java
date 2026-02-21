package com.campus.rms.service;

import com.campus.rms.dto.LoginRequest;
import com.campus.rms.dto.LoginResponse;
import com.campus.rms.model.User;
import com.campus.rms.repository.UserRepository;
import com.campus.rms.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailAndInstitute(request.getEmail(), request.getInstitute())
                .orElseThrow(() -> new RuntimeException("Invalid credentials or institute"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getId());
        return new LoginResponse(token, LoginResponse.fromUser(user));
    }

    public LoginResponse.UserDto getCurrentUser(User user) {
        return LoginResponse.fromUser(user);
    }
}
