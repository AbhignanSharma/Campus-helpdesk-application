package com.ohd.campus_helpdesk.controller;

import com.ohd.campus_helpdesk.dto.AuthResponse;
import com.ohd.campus_helpdesk.dto.LoginRequest;
import com.ohd.campus_helpdesk.dto.RegisterRequest;
import com.ohd.campus_helpdesk.enums.Role;
import com.ohd.campus_helpdesk.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // Public self-registration — always creates a REQUEST_CREATOR
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request, Role.REQUEST_CREATOR));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // Admin-only endpoints to create privileged users
    @PostMapping("/admin/create-facility-head")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthResponse> createFacilityHead(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request, Role.FACILITY_HEAD));
    }

    @PostMapping("/admin/create-assignee")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthResponse> createAssignee(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request, Role.ASSIGNEE));
    }
}
