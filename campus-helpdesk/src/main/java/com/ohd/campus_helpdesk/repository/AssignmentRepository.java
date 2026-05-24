package com.ohd.campus_helpdesk.repository;

import com.ohd.campus_helpdesk.entity.Assignment;
import com.ohd.campus_helpdesk.entity.ServiceRequest;
import com.ohd.campus_helpdesk.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByAssigneeOrderByAssignedAtDesc(User assignee);
    List<Assignment> findByRequest(ServiceRequest request);
}
