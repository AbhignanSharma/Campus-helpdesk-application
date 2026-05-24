package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.RequestStatus;
import com.ohd.campus_helpdesk.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ServiceRequestResponse {
    private Long id;
    private Long creatorId;
    private String creatorName;
    private Long facilityId;
    private String facilityName;
    private Severity severity;
    private String description;
    private RequestStatus status;
    private String closeReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
