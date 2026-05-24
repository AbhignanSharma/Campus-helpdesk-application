package com.ohd.campus_helpdesk.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class SystemReportResponse {
    private long totalRequests;
    private long unassigned;
    private long assigned;
    private long workInProgress;
    private long closed;
    private long rejected;
    private List<FacilityReportResponse> byFacility;
}
