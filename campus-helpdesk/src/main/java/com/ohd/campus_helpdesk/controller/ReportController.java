package com.ohd.campus_helpdesk.controller;

import com.ohd.campus_helpdesk.dto.FacilityReportResponse;
import com.ohd.campus_helpdesk.dto.SystemReportResponse;
import com.ohd.campus_helpdesk.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/system")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemReportResponse> getSystemReport() {
        return ResponseEntity.ok(reportService.getSystemReport());
    }

    @GetMapping("/facility/{facilityId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<FacilityReportResponse> getFacilityReport(@PathVariable Long facilityId) {
        return ResponseEntity.ok(reportService.getFacilityReport(facilityId));
    }

    @GetMapping("/facility/{facilityId}/by-date")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACILITY_HEAD')")
    public ResponseEntity<FacilityReportResponse> getFacilityReportByDate(
            @PathVariable Long facilityId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(reportService.getFacilityReportByDateRange(facilityId, from, to));
    }
}
