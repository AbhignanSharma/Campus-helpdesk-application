package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.Severity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ServiceRequestCreateDTO {

    @NotNull
    private Long facilityId;

    @NotNull
    private Severity severity;

    @NotBlank
    private String description;
}
