package com.ohd.campus_helpdesk.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignRequestDTO {

    @NotNull
    private Long assigneeId;

    private String note;
}
