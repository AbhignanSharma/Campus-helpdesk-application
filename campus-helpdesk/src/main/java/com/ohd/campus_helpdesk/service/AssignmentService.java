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
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ServiceRequestRepository requestRepository;
    private final StatusHistoryRepository statusHistoryRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public AssignmentResponse assignRequest(Long requestId, AssignRequestDTO dto, String email) {
        ServiceRequest request = getRequest(requestId);
        User assignedBy = getUserByEmail(email);
        User assignee = userRepository.findById(dto.getAssigneeId())
                .orElseThrow(() -> new RuntimeException("Assignee not found: " + dto.getAssigneeId()));

        if (request.getStatus() == RequestStatus.CLOSED || request.getStatus() == RequestStatus.REJECTED) {
            throw new RuntimeException("Cannot assign a " + request.getStatus() + " request");
        }

        RequestStatus oldStatus = request.getStatus();
        request.setStatus(RequestStatus.ASSIGNED);
        requestRepository.save(request);

        saveStatusHistory(request, oldStatus, RequestStatus.ASSIGNED, assignedBy,
                "Assigned to " + assignee.getName());

        Assignment assignment = Assignment.builder()
                .request(request)
                .assignee(assignee)
                .assignedBy(assignedBy)
                .note(dto.getNote())
                .build();

        AssignmentResponse response = toResponse(assignmentRepository.save(assignment));
        emailService.sendStatusChangedEmail(request, oldStatus);
        return response;
    }

    @Transactional
    public ServiceRequestResponse updateStatus(Long requestId, UpdateStatusDTO dto, String email) {
        ServiceRequest request = getRequest(requestId);
        User user = getUserByEmail(email);

        boolean isAssignedToUser = assignmentRepository.findByRequest(request)
                .stream().anyMatch(a -> a.getAssignee().getId().equals(user.getId()));

        if (!isAssignedToUser) {
            throw new RuntimeException("You are not assigned to this request");
        }

        RequestStatus oldStatus = request.getStatus();
        RequestStatus newStatus = dto.getNewStatus();

        if (newStatus == RequestStatus.UNASSIGNED || newStatus == RequestStatus.ASSIGNED) {
            throw new RuntimeException("Invalid status transition to: " + newStatus);
        }

        request.setStatus(newStatus);
        requestRepository.save(request);

        saveStatusHistory(request, oldStatus, newStatus, user, dto.getRemark());
        emailService.sendStatusChangedEmail(request, oldStatus);

        return toRequestResponse(request);
    }

    public List<AssignmentResponse> getAssignedToMe(String email) {
        User user = getUserByEmail(email);
        return assignmentRepository.findByAssigneeOrderByAssignedAtDesc(user)
                .stream().map(this::toResponse).toList();
    }

    public List<AssignmentResponse> getAssignmentsForRequest(Long requestId) {
        ServiceRequest request = getRequest(requestId);
        return assignmentRepository.findByRequest(request)
                .stream().map(this::toResponse).toList();
    }

    private void saveStatusHistory(ServiceRequest request, RequestStatus oldStatus,
                                   RequestStatus newStatus, User changedBy, String remark) {
        statusHistoryRepository.save(StatusHistory.builder()
                .request(request)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .changedBy(changedBy)
                .remark(remark)
                .build());
    }

    private ServiceRequest getRequest(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found: " + id));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    private AssignmentResponse toResponse(Assignment a) {
        return new AssignmentResponse(
                a.getId(),
                a.getRequest().getId(),
                a.getRequest().getDescription(),
                a.getRequest().getFacility().getName(),
                a.getRequest().getStatus(),
                a.getAssignee().getId(),
                a.getAssignee().getName(),
                a.getAssignedBy().getId(),
                a.getAssignedBy().getName(),
                a.getAssignedAt(),
                a.getNote()
        );
    }

    private ServiceRequestResponse toRequestResponse(ServiceRequest r) {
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
}
