package com.ohd.campus_helpdesk.service;

import com.ohd.campus_helpdesk.dto.UpdateUserDTO;
import com.ohd.campus_helpdesk.dto.UserResponse;
import com.ohd.campus_helpdesk.entity.User;
import com.ohd.campus_helpdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public UserResponse getUserById(Long id) {
        return toResponse(getUser(id));
    }

    public UserResponse updateUser(Long id, UpdateUserDTO dto) {
        User user = getUser(id);
        user.setName(dto.getName());
        user.setDepartment(dto.getDepartment());
        user.setEnabled(dto.isEnabled());
        return toResponse(userRepository.save(user));
    }

    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found: " + id);
        }
        userRepository.deleteById(id);
    }

    private User getUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole(),
                u.getDepartment(),
                u.isEnabled()
        );
    }
}
