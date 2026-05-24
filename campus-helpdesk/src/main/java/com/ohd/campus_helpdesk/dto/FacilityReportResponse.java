package com.ohd.campus_helpdesk.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class FacilityReportResponse {
    private Long facilityId;
    private String facilityName;
    private String facilityHeadName;
    private long total;
    private long unassigned;
    private long assigned;
    private long workInProgress;
    private long closed;
    private long rejected;
}
