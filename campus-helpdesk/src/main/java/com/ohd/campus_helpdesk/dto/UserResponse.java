package com.ohd.campus_helpdesk.dto;

import com.ohd.campus_helpdesk.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String department;
    private boolean enabled;
}
