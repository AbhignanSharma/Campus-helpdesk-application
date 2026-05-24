package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.RequestStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class StatusHistoryResponse {
    private Long id;
    private RequestStatus oldStatus;
    private RequestStatus newStatus;
    private String changedByName;
    private LocalDateTime changedAt;
    private String remark;
}
