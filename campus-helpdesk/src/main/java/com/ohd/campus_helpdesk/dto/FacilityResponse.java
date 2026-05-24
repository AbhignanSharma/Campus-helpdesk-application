package com.ohd.campus_helpdesk.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class FacilityResponse {
    private Long id;
    private String name;
    private String description;
    private Long facilityHeadId;
    private String facilityHeadName;
    private String facilityHeadEmail;
}
