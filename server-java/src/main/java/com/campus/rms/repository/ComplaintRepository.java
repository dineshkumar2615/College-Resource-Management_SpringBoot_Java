package com.campus.rms.repository;

import com.campus.rms.model.Complaint;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ComplaintRepository extends MongoRepository<Complaint, String> {
    List<Complaint> findByUserId(String userId);

    List<Complaint> findAllByOrderByCreatedAtDesc();
}
