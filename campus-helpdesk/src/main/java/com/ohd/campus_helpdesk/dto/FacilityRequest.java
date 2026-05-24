package com.ohd.campus_helpdesk.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FacilityRequest {

    @NotBlank
    private String name;

    private String description;

    private Long facilityHeadId;
}
