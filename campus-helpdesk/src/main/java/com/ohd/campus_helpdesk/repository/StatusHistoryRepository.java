package com.ohd.campus_helpdesk.repository;

import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.entity.StatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StatusHistoryRepository extends JpaRepository<StatusHistory, Long> {
    List<StatusHistory> findByRequestOrderByChangedAtAsc(ServiceRequest request);
}
