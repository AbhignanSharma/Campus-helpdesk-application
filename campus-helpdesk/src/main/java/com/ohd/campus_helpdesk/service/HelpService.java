package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.dto.HelpTopicResponse;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class HelpService {

    private static final List<HelpTopicResponse> TOPICS = List.of(

        new HelpTopicResponse(
            "getting-started",
            "How to register and log in to the Campus Help Desk",
            List.of(
                "POST /api/auth/register — create an account (name, email, password, department). You are registered as a REQUEST_CREATOR.",
                "POST /api/auth/login — provide email and password to receive a JWT token.",
                "Include the token in all subsequent requests as: Authorization: Bearer <token>"
            )
        ),

        new HelpTopicResponse(
            "submit-request",
            "How to submit a service request",
            List.of(
                "POST /api/requests — provide facilityId, severity (LOW/MEDIUM/HIGH/CRITICAL), and description.",
                "Your request is created with status UNASSIGNED.",
                "You will receive an email confirmation (if mail is enabled).",
                "GET /api/requests/my — view all your submitted requests."
            )
        ),

        new HelpTopicResponse(
            "track-request",
            "How to track your request status",
            List.of(
                "GET /api/requests/{id} — view full details of a specific request.",
                "GET /api/requests/{id}/history — view the full status change history with timestamps and remarks.",
                "Possible statuses: UNASSIGNED → ASSIGNED → WORK_IN_PROGRESS → CLOSED or REJECTED."
            )
        ),

        new HelpTopicResponse(
            "close-request",
            "How to close your request",
            List.of(
                "PUT /api/requests/{id}/close — you can close your own request at any time.",
                "Provide a closeReason in the request body.",
                "A CLOSED request cannot be reopened or reassigned."
            )
        ),

        new HelpTopicResponse(
            "facility-head-guide",
            "Guide for Facility Heads — assigning and monitoring requests",
            List.of(
                "GET /api/requests/open — list all requests that are UNASSIGNED or ASSIGNED (available for action).",
                "GET /api/requests/by-status?status=UNASSIGNED — filter requests by status.",
                "POST /api/requests/{id}/assign — assign a request to an assignee (provide assigneeId and optional note).",
                "GET /api/requests/{id}/assignments — view assignment history for a request.",
                "GET /api/reports/facility/{facilityId} — view a report for your facility.",
                "GET /api/reports/facility/{facilityId}/by-date?from=...&to=... — report for a date range (ISO-8601 format)."
            )
        ),

        new HelpTopicResponse(
            "assignee-guide",
            "Guide for Assignees — working on assigned requests",
            List.of(
                "GET /api/assignments/assigned-to-me — list all requests currently assigned to you.",
                "PUT /api/requests/{id}/status — update the status of an assigned request.",
                "Valid status transitions: ASSIGNED → WORK_IN_PROGRESS → CLOSED.",
                "Provide a remark in the request body when updating status."
            )
        ),

        new HelpTopicResponse(
            "admin-guide",
            "Guide for Admins — user and facility management",
            List.of(
                "POST /api/auth/admin/create-facility-head — create a FACILITY_HEAD account.",
                "POST /api/auth/admin/create-assignee — create an ASSIGNEE account.",
                "GET /api/admin/users — list all users.",
                "PUT /api/admin/users/{id} — update a user's name, department, or enabled status.",
                "DELETE /api/admin/users/{id} — delete a user.",
                "POST /api/facilities — create a new facility.",
                "PUT /api/facilities/{id} — update a facility (name, description, facilityHeadId).",
                "DELETE /api/facilities/{id} — delete a facility.",
                "GET /api/reports/system — system-wide report across all facilities."
            )
        ),

        new HelpTopicResponse(
            "facilities",
            "How to view available facilities",
            List.of(
                "GET /api/facilities — list all facilities (available to all authenticated users).",
                "GET /api/facilities/{id} — view details of a specific facility including the facility head."
            )
        ),

        new HelpTopicResponse(
            "change-password",
            "How to change your password",
            List.of(
                "PUT /api/users/change-password — provide currentPassword and newPassword.",
                "You must be authenticated; you can only change your own password."
            )
        ),

        new HelpTopicResponse(
            "roles",
            "User roles and their permissions",
            List.of(
                "REQUEST_CREATOR — can submit requests, track their own requests, close their own requests.",
                "ASSIGNEE — can view requests assigned to them and update their status.",
                "FACILITY_HEAD — can assign requests, view facility reports, manage requests in their facility.",
                "ADMIN — full access: manage users, facilities, view all requests, system reports."
            )
        )
    );

    private static final Map<String, String> TOPIC_INDEX = Map.of(
        "getting-started", "Register and log in",
        "submit-request", "Submit a service request",
        "track-request", "Track your request status",
        "close-request", "Close your request",
        "facility-head-guide", "Facility Head — assign and monitor requests",
        "assignee-guide", "Assignee — work on assigned requests",
        "admin-guide", "Admin — user and facility management",
        "facilities", "View available facilities",
        "change-password", "Change your password",
        "roles", "User roles and permissions"
    );

    public Map<String, String> getTopicIndex() {
        return TOPIC_INDEX;
    }

    public List<HelpTopicResponse> getAllTopics() {
        return TOPICS;
    }

    public Optional<HelpTopicResponse> getTopicBySlug(String slug) {
        return TOPICS.stream()
                .filter(t -> t.getTopic().equalsIgnoreCase(slug))
                .findFirst();
    }
}
