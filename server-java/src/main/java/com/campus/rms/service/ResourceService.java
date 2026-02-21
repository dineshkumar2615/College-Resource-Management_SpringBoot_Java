package com.campus.rms.service;

import com.campus.rms.dto.MaintenanceRequest;
import com.campus.rms.dto.ResourceRequest;
import com.campus.rms.model.Booking;
import com.campus.rms.model.Resource;
import com.campus.rms.model.User;
import com.campus.rms.repository.BookingRepository;
import com.campus.rms.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;

    public List<Map<String, Object>> getResources(User currentUser, Instant startTime, Instant endTime,
            Integer expectedAttendees) {
        List<Resource> resources = resourceRepository.findByInstitute(currentUser.getInstitute());
        List<Map<String, Object>> result = new ArrayList<>();

        for (Resource resource : resources) {
            Map<String, Object> resourceMap = new HashMap<>();
            resourceMap.put("id", resource.getId());
            resourceMap.put("_id", resource.getId());
            resourceMap.put("name", resource.getName());
            resourceMap.put("type", resource.getType());
            resourceMap.put("institute", resource.getInstitute());
            resourceMap.put("capacity", resource.getCapacity());
            resourceMap.put("description", resource.getDescription());
            resourceMap.put("img", resource.getImg());
            resourceMap.put("maintenancePeriods", resource.getMaintenancePeriods());

            boolean isBooked = false;
            Instant bookedUntil = null;
            boolean isMaintenance = false;
            String maintenanceReason = null;

            if (startTime != null && endTime != null) {
                // Check capacity filter
                if (expectedAttendees != null && resource.getCapacity() != null
                        && resource.getCapacity() < expectedAttendees) {
                    resourceMap.put("isBooked", false);
                    resourceMap.put("isMaintenance", false);
                    resourceMap.put("belowCapacity", true);
                    result.add(resourceMap);
                    continue;
                }

                // Check maintenance conflicts
                Instant bufferStart = startTime.minus(15, ChronoUnit.MINUTES);
                Instant bufferEnd = endTime.plus(15, ChronoUnit.MINUTES);

                if (resource.getMaintenancePeriods() != null) {
                    for (Resource.MaintenancePeriod mp : resource.getMaintenancePeriods()) {
                        if (mp.getStart().isBefore(bufferEnd) && mp.getEnd().isAfter(bufferStart)) {
                            isMaintenance = true;
                            maintenanceReason = mp.getReason();
                            break;
                        }
                    }
                }

                // Check booking conflicts (with 15-min buffer)
                if (!isMaintenance) {
                    List<Booking> conflicts = bookingRepository.findConflictingBookings(
                            resource.getId(), bufferStart, bufferEnd);
                    if (!conflicts.isEmpty()) {
                        isBooked = true;
                        bookedUntil = conflicts.stream()
                                .map(Booking::getEndTime)
                                .max(Comparator.naturalOrder())
                                .orElse(null);
                    }
                }
            }

            resourceMap.put("isBooked", isBooked);
            resourceMap.put("bookedUntil", bookedUntil);
            resourceMap.put("isMaintenance", isMaintenance);
            resourceMap.put("maintenanceReason", maintenanceReason);
            result.add(resourceMap);
        }

        return result;
    }

    public Resource createResource(ResourceRequest req) {
        Resource resource = new Resource();
        resource.setName(req.getName());
        resource.setType(req.getType());
        resource.setInstitute(req.getInstitute());
        resource.setCapacity(req.getCapacity());
        resource.setDescription(req.getDescription());
        resource.setMaintenancePeriods(new ArrayList<>());
        return resourceRepository.save(resource);
    }

    public Resource scheduleMaintenance(String resourceId, MaintenanceRequest req, User currentUser) {
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        // Add maintenance period
        Resource.MaintenancePeriod mp = new Resource.MaintenancePeriod(req.getStart(), req.getEnd(),
                req.getReason() != null ? req.getReason() : "Internal Maintenance");
        if (resource.getMaintenancePeriods() == null) {
            resource.setMaintenancePeriods(new ArrayList<>());
        }
        resource.getMaintenancePeriods().add(mp);

        // Cancel conflicting approved bookings
        List<Booking> conflicts = bookingRepository.findApprovedBookingsInRange(
                resourceId, req.getStart(), req.getEnd());

        for (Booking booking : conflicts) {
            booking.setStatus("Cancelled");
            booking.setCancellationReason("Maintenance: " + mp.getReason());
            bookingRepository.save(booking);

            // Notify affected user
            notificationService.createAndSend(
                    booking.getUserId(),
                    "Booking Cancelled",
                    "Your booking for " + resource.getName() + " on " +
                            booking.getStartTime() + " has been cancelled due to scheduled maintenance: "
                            + mp.getReason(),
                    "Booking");
        }

        return resourceRepository.save(resource);
    }

    public Resource getById(String id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
    }

    public void deleteResource(String id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        // Delete all bookings associated with this resource
        List<Booking> bookings = bookingRepository.findByResourceId(id);
        if (!bookings.isEmpty()) {
            bookingRepository.deleteAll(bookings);
        }

        resourceRepository.delete(resource);
    }
}
