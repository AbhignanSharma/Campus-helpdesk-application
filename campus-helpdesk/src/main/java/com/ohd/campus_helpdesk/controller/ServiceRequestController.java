package com.ohd.campus_helpdesk.controller;

import com.ohd.campus_helpdesk.dto.*;
import com.ohd.campus_helpdesk.enums.RequestStatus;
import com.ohd.campus_helpdesk.service.ServiceRequestService;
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
public class ServiceRequestController {

    private final ServiceRequestService requestService;

    @PostMapping
    public ResponseEntity<ServiceRequestResponse> create(
            @Valid @RequestBody ServiceRequestCreateDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.createRequest(dto, userDetails.getUsername()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ServiceRequestResponse>> getMyRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getMyRequests(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceRequestResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getRequestById(id, userDetails.getUsername()));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<StatusHistoryResponse>> getHistory(@PathVariable Long id) {
        return ResponseEntity.ok(requestService.getStatusHistory(id));
    }

    @PutMapping("/{id}/close")
    public ResponseEntity<ServiceRequestResponse> close(
            @PathVariable Long id,
            @Valid @RequestBody CloseRequestDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.closeRequest(id, dto, userDetails.getUsername()));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<ServiceRequestResponse> reject(
            @PathVariable Long id,
            @Valid @RequestBody CloseRequestDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.rejectRequest(id, dto, userDetails.getUsername()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<List<ServiceRequestResponse>> getAll() {
        return ResponseEntity.ok(requestService.getAllRequests());
    }

    @GetMapping("/open")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<List<ServiceRequestResponse>> getOpen() {
        return ResponseEntity.ok(requestService.getOpenRequests());
    }

    @GetMapping("/by-status")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<List<ServiceRequestResponse>> getByStatus(@RequestParam RequestStatus status) {
        return ResponseEntity.ok(requestService.getRequestsByStatus(status));
    }
}
