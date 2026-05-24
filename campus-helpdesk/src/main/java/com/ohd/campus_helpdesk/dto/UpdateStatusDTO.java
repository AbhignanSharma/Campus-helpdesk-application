package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.RequestStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateStatusDTO {

    @NotNull
    private RequestStatus newStatus;

    private String remark;
}
