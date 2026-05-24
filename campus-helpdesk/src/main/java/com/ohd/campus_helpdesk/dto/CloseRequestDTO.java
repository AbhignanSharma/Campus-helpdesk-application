package com.ohd.campus_helpdesk.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CloseRequestDTO {

    @NotBlank
    private String reason;
}
