package com.campus.rms.repository;

import com.campus.rms.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import java.time.Instant;
import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {
    List<Booking> findByUserId(String userId);

    List<Booking> findByResourceId(String resourceId);

    List<Booking> findByStatus(String status);

    List<Booking> findByCoordinatorId(String coordinatorId);

    List<Booking> findByDepartmentAndStatus(String department, String status);

    List<Booking> findByStatusIn(List<String> statuses);

    @Query("{ 'resourceId': ?0, 'status': 'Approved', 'startTime': { $lt: ?2 }, 'endTime': { $gt: ?1 } }")
    List<Booking> findConflictingBookings(String resourceId, Instant newStart, Instant newEnd);

    @Query("{ 'resourceId': ?0, 'status': 'Approved', 'startTime': { $lt: ?2 }, 'endTime': { $gt: ?1 } }")
    List<Booking> findApprovedBookingsInRange(String resourceId, Instant start, Instant end);

    List<Booking> findByUserIdOrCoordinatorId(String userId, String coordinatorId);

    List<Booking> findByDepartment(String department);
}
