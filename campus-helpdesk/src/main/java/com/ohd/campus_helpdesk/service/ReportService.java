package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.dto.FacilityReportResponse;
import com.ohd.campus_helpdesk.dto.SystemReportResponse;
import com.ohd.campus_helpdesk.entity.Facility;
import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.enums.RequestStatus;
import com.ohd.campus_helpdesk.repository.FacilityRepository;
import com.ohd.campus_helpdesk.repository.ServiceRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final FacilityRepository facilityRepository;
    private final ServiceRequestRepository requestRepository;

    public FacilityReportResponse getFacilityReport(Long facilityId) {
        Facility facility = facilityRepository.findById(facilityId)
                .orElseThrow(() -> new RuntimeException("Facility not found: " + facilityId));
        List<ServiceRequest> requests = requestRepository.findByFacility(facility);
        return buildFacilityReport(facility, requests);
    }

    public FacilityReportResponse getFacilityReportByDateRange(Long facilityId,
                                                                LocalDateTime from,
                                                                LocalDateTime to) {
        Facility facility = facilityRepository.findById(facilityId)
                .orElseThrow(() -> new RuntimeException("Facility not found: " + facilityId));
        List<ServiceRequest> requests = requestRepository
                .findByFacilityAndCreatedAtBetween(facility, from, to);
        return buildFacilityReport(facility, requests);
    }

    public SystemReportResponse getSystemReport() {
        List<ServiceRequest> all = requestRepository.findAllByOrderByCreatedAtDesc();

        List<FacilityReportResponse> byFacility = facilityRepository.findAll().stream()
                .map(f -> buildFacilityReport(f,
                        all.stream().filter(r -> r.getFacility().getId().equals(f.getId())).toList()))
                .toList();

        return new SystemReportResponse(
                all.size(),
                countByStatus(all, RequestStatus.UNASSIGNED),
                countByStatus(all, RequestStatus.ASSIGNED),
                countByStatus(all, RequestStatus.WORK_IN_PROGRESS),
                countByStatus(all, RequestStatus.CLOSED),
                countByStatus(all, RequestStatus.REJECTED),
                byFacility
        );
    }

    private FacilityReportResponse buildFacilityReport(Facility facility, List<ServiceRequest> requests) {
        String headName = facility.getFacilityHead() != null ? facility.getFacilityHead().getName() : "Unassigned";
        return new FacilityReportResponse(
                facility.getId(),
                facility.getName(),
                headName,
                requests.size(),
                countByStatus(requests, RequestStatus.UNASSIGNED),
                countByStatus(requests, RequestStatus.ASSIGNED),
                countByStatus(requests, RequestStatus.WORK_IN_PROGRESS),
                countByStatus(requests, RequestStatus.CLOSED),
                countByStatus(requests, RequestStatus.REJECTED)
        );
    }

    private long countByStatus(List<ServiceRequest> requests, RequestStatus status) {
        return requests.stream().filter(r -> r.getStatus() == status).count();
    }
}
