package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.entity.User;
import com.ohd.campus_helpdesk.enums.RequestStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.enabled:true}")
    private boolean mailEnabled;

    @Value("${spring.mail.username}")
    private String fromAddress;

    @Async
    public void sendRequestCreatedEmail(ServiceRequest request) {
        // Extract all data while still in the calling thread's JPA session
        long requestId = request.getId();
        String facilityName = request.getFacility().getName();
        String severity = request.getSeverity().name();
        String description = request.getDescription();
        String status = request.getStatus().name();
        String creatorName = request.getCreator().getName();
        String creatorEmail = request.getCreator().getEmail();
        String createdAt = request.getCreatedAt().toString();

        String subject = "[OHD] New Request #" + requestId + " Created - " + facilityName;
        String body = "Dear User,\n\n"
                + "A new service request has been created.\n\n"
                + "Request ID   : " + requestId + "\n"
                + "Facility     : " + facilityName + "\n"
                + "Severity     : " + severity + "\n"
                + "Description  : " + description + "\n"
                + "Status       : " + status + "\n"
                + "Created By   : " + creatorName + "\n"
                + "Created At   : " + createdAt + "\n\n"
                + "Please log in to the OHD system to track this request.\n\n"
                + "Regards,\nOHD System";

        sendSafe(creatorEmail, subject, body);
    }

    @Async
    public void sendStatusChangedEmail(ServiceRequest request, RequestStatus oldStatus) {
        // Extract all data while still in the calling thread's JPA session
        long requestId = request.getId();
        String facilityName = request.getFacility().getName();
        String description = request.getDescription();
        String newStatus = request.getStatus().name();
        String closeReason = request.getCloseReason();
        String creatorEmail = request.getCreator().getEmail();

        String subject = "[OHD] Request #" + requestId + " Status Changed: "
                + oldStatus + " → " + newStatus;
        String body = "Dear User,\n\n"
                + "The status of a service request has been updated.\n\n"
                + "Request ID   : " + requestId + "\n"
                + "Facility     : " + facilityName + "\n"
                + "Description  : " + description + "\n"
                + "Old Status   : " + oldStatus + "\n"
                + "New Status   : " + newStatus + "\n"
                + (closeReason != null ? "Reason       : " + closeReason + "\n" : "")
                + "\nPlease log in to the OHD system for more details.\n\n"
                + "Regards,\nOHD System";

        sendSafe(creatorEmail, subject, body);
    }

    @Async
    public void sendPeriodicReportEmail(User facilityHead, List<ServiceRequest> requests) {
        String name = facilityHead.getName();
        String email = facilityHead.getEmail();
        long total = requests.size();
        long open = requests.stream()
                .filter(r -> r.getStatus() != RequestStatus.CLOSED && r.getStatus() != RequestStatus.REJECTED)
                .count();
        long closed = requests.stream()
                .filter(r -> r.getStatus() == RequestStatus.CLOSED)
                .count();
        long rejected = requests.stream()
                .filter(r -> r.getStatus() == RequestStatus.REJECTED)
                .count();

        String subject = "[OHD] Periodic Summary Report - " + name;
        String body = "Dear " + name + ",\n\n"
                + "Here is your periodic summary report for the Online Help Desk:\n\n"
                + "Total Requests : " + total + "\n"
                + "Open           : " + open + "\n"
                + "Closed         : " + closed + "\n"
                + "Rejected       : " + rejected + "\n\n"
                + "Please log in to the OHD system for more details.\n\n"
                + "Regards,\nOHD System";

        sendSafe(email, subject, body);
    }

    private void sendSafe(String to, String subject, String body) {
        if (!mailEnabled) {
            log.info("[Mail disabled] Would send to {}: {}", to, subject);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent to {}: {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
