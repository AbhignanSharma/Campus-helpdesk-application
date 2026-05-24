package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.dto.*;
import com.ohd.campus_helpdesk.entity.*;
import com.ohd.campus_helpdesk.enums.RequestStatus;
import com.ohd.campus_helpdesk.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceRequestService {

    private final ServiceRequestRepository requestRepository;
    private final StatusHistoryRepository statusHistoryRepository;
    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public ServiceRequestResponse createRequest(ServiceRequestCreateDTO dto, String email) {
        User creator = getUserByEmail(email);
        Facility facility = facilityRepository.findById(dto.getFacilityId())
                .orElseThrow(() -> new RuntimeException("Facility not found: " + dto.getFacilityId()));

        ServiceRequest request = ServiceRequest.builder()
                .creator(creator)
                .facility(facility)
                .severity(dto.getSeverity())
                .description(dto.getDescription())
                .build();

        ServiceRequest saved = requestRepository.save(request);

        saveStatusHistory(saved, null, RequestStatus.UNASSIGNED, creator, "Request created");
        emailService.sendRequestCreatedEmail(saved);

        return toResponse(saved);
    }

    public List<ServiceRequestResponse> getMyRequests(String email) {
        User user = getUserByEmail(email);
        return requestRepository.findByCreatorOrderByCreatedAtDesc(user)
                .stream().map(this::toResponse).toList();
    }

    public ServiceRequestResponse getRequestById(Long id, String email) {
        ServiceRequest request = getRequest(id);
        User user = getUserByEmail(email);

        boolean isCreator = request.getCreator().getId().equals(user.getId());
        boolean isAdminOrHead = user.getRole().name().equals("ADMIN")
                || user.getRole().name().equals("FACILITY_HEAD");
        boolean isAssignee = user.getRole().name().equals("ASSIGNEE");

        if (!isCreator && !isAdminOrHead && !isAssignee) {
            throw new RuntimeException("Access denied");
        }
        return toResponse(request);
    }

    public List<StatusHistoryResponse> getStatusHistory(Long requestId) {
        ServiceRequest request = getRequest(requestId);
        return statusHistoryRepository.findByRequestOrderByChangedAtAsc(request)
                .stream().map(this::toHistoryResponse).toList();
    }

    @Transactional
    public ServiceRequestResponse closeRequest(Long id, CloseRequestDTO dto, String email) {
        ServiceRequest request = getRequest(id);
        User user = getUserByEmail(email);

        boolean isCreator = request.getCreator().getId().equals(user.getId());
        boolean isAdminOrHead = user.getRole().name().equals("ADMIN")
                || user.getRole().name().equals("FACILITY_HEAD");

        if (!isCreator && !isAdminOrHead) {
            throw new RuntimeException("Only the creator, admin, or facility head can close this request");
        }
        if (request.getStatus() == RequestStatus.CLOSED || request.getStatus() == RequestStatus.REJECTED) {
            throw new RuntimeException("Request is already " + request.getStatus());
        }

        RequestStatus oldStatus = request.getStatus();
        request.setStatus(RequestStatus.CLOSED);
        request.setCloseReason(dto.getReason());
        ServiceRequest saved = requestRepository.save(request);

        saveStatusHistory(saved, oldStatus, RequestStatus.CLOSED, user, dto.getReason());
        emailService.sendStatusChangedEmail(saved, oldStatus);

        return toResponse(saved);
    }

    @Transactional
    public ServiceRequestResponse rejectRequest(Long id, CloseRequestDTO dto, String email) {
        ServiceRequest request = getRequest(id);
        User user = getUserByEmail(email);

        if (request.getStatus() == RequestStatus.CLOSED || request.getStatus() == RequestStatus.REJECTED) {
            throw new RuntimeException("Request is already " + request.getStatus());
        }

        RequestStatus oldStatus = request.getStatus();
        request.setStatus(RequestStatus.REJECTED);
        request.setCloseReason(dto.getReason());
        ServiceRequest saved = requestRepository.save(request);

        saveStatusHistory(saved, oldStatus, RequestStatus.REJECTED, user, dto.getReason());
        emailService.sendStatusChangedEmail(saved, oldStatus);

        return toResponse(saved);
    }

    public List<ServiceRequestResponse> getAllRequests() {
        return requestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).toList();
    }

    public List<ServiceRequestResponse> getOpenRequests() {
        return requestRepository.findByStatusNotInOrderByCreatedAtDesc(
                List.of(RequestStatus.CLOSED, RequestStatus.REJECTED))
                .stream().map(this::toResponse).toList();
    }

    public List<ServiceRequestResponse> getRequestsByStatus(RequestStatus status) {
        return requestRepository.findByStatusOrderByCreatedAtDesc(status)
                .stream().map(this::toResponse).toList();
    }

    private void saveStatusHistory(ServiceRequest request, RequestStatus oldStatus,
                                   RequestStatus newStatus, User changedBy, String remark) {
        StatusHistory history = StatusHistory.builder()
                .request(request)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .changedBy(changedBy)
                .remark(remark)
                .build();
        statusHistoryRepository.save(history);
    }

    private ServiceRequest getRequest(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found: " + id));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    private ServiceRequestResponse toResponse(ServiceRequest r) {
        return new ServiceRequestResponse(
                r.getId(),
                r.getCreator().getId(),
                r.getCreator().getName(),
                r.getFacility().getId(),
                r.getFacility().getName(),
                r.getSeverity(),
                r.getDescription(),
                r.getStatus(),
                r.getCloseReason(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private StatusHistoryResponse toHistoryResponse(StatusHistory h) {
        return new StatusHistoryResponse(
                h.getId(),
                h.getOldStatus(),
                h.getNewStatus(),
                h.getChangedBy().getName(),
                h.getChangedAt(),
                h.getRemark()
        );
    }
}
