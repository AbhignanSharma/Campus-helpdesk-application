package com.ohd.campus_helpdesk.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class HelpTopicResponse {
    private String topic;
    private String description;
    private List<String> steps;
}
