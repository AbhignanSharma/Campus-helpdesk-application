package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.dto.FacilityRequest;
import com.ohd.campus_helpdesk.dto.FacilityResponse;
import com.ohd.campus_helpdesk.entity.Facility;
import com.ohd.campus_helpdesk.entity.User;
import com.ohd.campus_helpdesk.repository.FacilityRepository;
import com.ohd.campus_helpdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FacilityService {

    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;

    public FacilityResponse create(FacilityRequest request) {
        if (facilityRepository.existsByName(request.getName())) {
            throw new RuntimeException("Facility already exists: " + request.getName());
        }

        Facility facility = Facility.builder()
                .name(request.getName())
                .description(request.getDescription())
                .facilityHead(resolveFacilityHead(request.getFacilityHeadId()))
                .build();

        return toResponse(facilityRepository.save(facility));
    }

    public FacilityResponse update(Long id, FacilityRequest request) {
        Facility facility = facilityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Facility not found: " + id));

        facility.setName(request.getName());
        facility.setDescription(request.getDescription());
        facility.setFacilityHead(resolveFacilityHead(request.getFacilityHeadId()));

        return toResponse(facilityRepository.save(facility));
    }

    public void delete(Long id) {
        if (!facilityRepository.existsById(id)) {
            throw new RuntimeException("Facility not found: " + id);
        }
        facilityRepository.deleteById(id);
    }

    public List<FacilityResponse> getAll() {
        return facilityRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public FacilityResponse getById(Long id) {
        return facilityRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Facility not found: " + id));
    }

    private User resolveFacilityHead(Long facilityHeadId) {
        if (facilityHeadId == null) return null;
        return userRepository.findById(facilityHeadId)
                .orElseThrow(() -> new RuntimeException("User not found: " + facilityHeadId));
    }

    private FacilityResponse toResponse(Facility facility) {
        User head = facility.getFacilityHead();
        return new FacilityResponse(
                facility.getId(),
                facility.getName(),
                facility.getDescription(),
                head != null ? head.getId() : null,
                head != null ? head.getName() : null,
                head != null ? head.getEmail() : null
        );
    }
}
