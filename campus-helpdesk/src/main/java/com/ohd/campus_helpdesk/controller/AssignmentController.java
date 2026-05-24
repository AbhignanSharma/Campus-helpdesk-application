package com.ohd.campus_helpdesk.controller;

import com.ohd.campus_helpdesk.dto.*;
import com.ohd.campus_helpdesk.service.AssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('FACILITY_HEAD', 'ADMIN')")
    public ResponseEntity<AssignmentResponse> assign(
            @PathVariable Long id,
            @Valid @RequestBody AssignRequestDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(assignmentService.assignRequest(id, dto, userDetails.getUsername()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ASSIGNEE')")
    public ResponseEntity<ServiceRequestResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(assignmentService.updateStatus(id, dto, userDetails.getUsername()));
    }

    @GetMapping("/assigned-to-me")
    @PreAuthorize("hasRole('ASSIGNEE')")
    public ResponseEntity<List<AssignmentResponse>> getAssignedToMe(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(assignmentService.getAssignedToMe(userDetails.getUsername()));
    }

    @GetMapping("/{id}/assignments")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<List<AssignmentResponse>> getAssignmentsForRequest(@PathVariable Long id) {
        return ResponseEntity.ok(assignmentService.getAssignmentsForRequest(id));
    }
}
