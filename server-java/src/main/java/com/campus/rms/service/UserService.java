package com.campus.rms.service;

import com.campus.rms.dto.UserCreateRequest;
import com.campus.rms.model.User;
import com.campus.rms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User createUser(UserCreateRequest req, User currentUser) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        if (userRepository.existsByUserId(req.getUserId())) {
            throw new RuntimeException("User ID already exists");
        }

        User user = new User();
        user.setUserId(req.getUserId());
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setRole(req.getRole());
        user.setDesignation(req.getDesignation());
        user.setDepartment(req.getDepartment());
        user.setInstitute(currentUser.getInstitute());
        user.setGender(req.getGender());
        user.setYear(req.getYear());
        user.setBatch(req.getBatch());

        return userRepository.save(user);
    }

    public void deleteUser(String id) {
        userRepository.deleteById(id);
    }

    public List<User> getFacultyForBooking(User currentUser) {
        // Return faculty in same department and institute for coordinator dropdown
        return userRepository.findByRoleAndDepartmentAndInstitute("Faculty", currentUser.getDepartment(),
                currentUser.getInstitute());
    }

    public List<User> getAllUsers(User currentUser) {
        return userRepository.findByInstitute(currentUser.getInstitute());
    }
}
