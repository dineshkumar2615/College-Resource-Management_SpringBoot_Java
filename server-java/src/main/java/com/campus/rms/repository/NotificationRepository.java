package com.campus.rms.repository;

import com.campus.rms.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.domain.Sort;
import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByUserId(String userId, Sort sort);

    List<Notification> findByUserIdAndIsRead(String userId, boolean isRead);

    long countByUserIdAndIsRead(String userId, boolean isRead);
}
