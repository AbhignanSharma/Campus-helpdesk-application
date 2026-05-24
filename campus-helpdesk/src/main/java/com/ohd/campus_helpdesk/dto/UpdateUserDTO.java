package com.ohd.campus_helpdesk.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateUserDTO {

    @NotBlank
    private String name;

    private String department;

    private boolean enabled;
}
