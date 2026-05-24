package com.ohd.campus_helpdesk.repository;

import com.ohd.campus_helpdesk.entity.Facility;
import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.entity.User;
import com.ohd.campus_helpdesk.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    List<ServiceRequest> findByCreatorOrderByCreatedAtDesc(User creator);
    List<ServiceRequest> findAllByOrderByCreatedAtDesc();
    List<ServiceRequest> findByStatusOrderByCreatedAtDesc(RequestStatus status);
    List<ServiceRequest> findByStatusNotInOrderByCreatedAtDesc(List<RequestStatus> statuses);
    List<ServiceRequest> findByFacility(Facility facility);
    List<ServiceRequest> findByFacilityAndCreatedAtBetween(Facility facility, LocalDateTime from, LocalDateTime to);
}
