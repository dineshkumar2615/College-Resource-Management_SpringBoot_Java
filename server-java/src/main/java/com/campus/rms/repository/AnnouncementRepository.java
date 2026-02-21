package com.campus.rms.repository;

import com.campus.rms.model.Announcement;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import java.time.Instant;
import java.util.List;

public interface AnnouncementRepository extends MongoRepository<Announcement, String> {
    @Query("{ $or: [ { 'expiresAt': null }, { 'expiresAt': { $gt: ?0 } } ], 'targetRoles': { $in: ?1 } }")
    List<Announcement> findActiveByTargetRoles(Instant now, List<String> roles);
}
