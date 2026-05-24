package com.ohd.campus_helpdesk.repository;

import com.ohd.campus_helpdesk.entity.Facility;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FacilityRepository extends JpaRepository<Facility, Long> {
    boolean existsByName(String name);
}
