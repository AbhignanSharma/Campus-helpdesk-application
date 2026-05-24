package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.entity.User;
import com.ohd.campus_helpdesk.enums.Role;
import com.ohd.campus_helpdesk.repository.ServiceRequestRepository;
import com.ohd.campus_helpdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReportScheduler {

    private final UserRepository userRepository;
    private final ServiceRequestRepository requestRepository;
    private final EmailService emailService;

    // Runs every Monday at 8:00 AM
    @Scheduled(cron = "0 0 8 * * MON")
    public void sendWeeklyReports() {
        log.info("Sending weekly facility head reports...");

        List<User> facilityHeads = userRepository.findByRole(Role.FACILITY_HEAD);
        List<ServiceRequest> allRequests = requestRepository.findAllByOrderByCreatedAtDesc();

        for (User head : facilityHeads) {
            List<ServiceRequest> headRequests = allRequests.stream()
                    .filter(r -> r.getFacility().getFacilityHead() != null
                            && r.getFacility().getFacilityHead().getId().equals(head.getId()))
                    .toList();

            if (!headRequests.isEmpty()) {
                emailService.sendPeriodicReportEmail(head, headRequests);
            }
        }

        log.info("Weekly reports sent to {} facility heads.", facilityHeads.size());
    }
}
