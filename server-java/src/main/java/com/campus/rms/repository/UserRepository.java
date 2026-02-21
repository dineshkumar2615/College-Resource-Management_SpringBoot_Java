package com.campus.rms.repository;

import com.campus.rms.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);

    Optional<User> findByEmailAndInstitute(String email, String institute);

    List<User> findByRoleAndInstitute(String role, String institute);

    List<User> findByRoleAndDepartmentAndInstitute(String role, String department, String institute);

    boolean existsByEmail(String email);

    boolean existsByUserId(String userId);

    List<User> findByInstitute(String institute);

    List<User> findByDesignationAndDepartmentAndInstitute(String designation, String department, String institute);

    List<User> findByRoleInAndInstitute(List<String> roles, String institute);

    void deleteByEmailEndsWith(String suffix);
}
