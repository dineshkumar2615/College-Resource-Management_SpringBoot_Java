package com.campus.rms.repository;

import com.campus.rms.model.Resource;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ResourceRepository extends MongoRepository<Resource, String> {
    List<Resource> findByInstitute(String institute);

    List<Resource> findByInstituteAndCapacityGreaterThanEqual(String institute, int capacity);

    List<Resource> findByNameAndInstitute(String name, String institute);
}
