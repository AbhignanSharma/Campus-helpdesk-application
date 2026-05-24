package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.RequestStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class AssignmentResponse {
    private Long id;
    private Long requestId;
    private String requestDescription;
    private String facilityName;
    private RequestStatus requestStatus;
    private Long assigneeId;
    private String assigneeName;
    private Long assignedById;
    private String assignedByName;
    private LocalDateTime assignedAt;
    private String note;
}
