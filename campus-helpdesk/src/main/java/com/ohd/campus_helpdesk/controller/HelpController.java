package com.ohd.campus_helpdesk.controller;

import com.ohd.campus_helpdesk.dto.HelpTopicResponse;
import com.ohd.campus_helpdesk.service.HelpService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/help")
@RequiredArgsConstructor
public class HelpController {

    private final HelpService helpService;

    @GetMapping
    public ResponseEntity<Map<String, String>> getTopicIndex() {
        return ResponseEntity.ok(helpService.getTopicIndex());
    }

    @GetMapping("/all")
    public ResponseEntity<List<HelpTopicResponse>> getAllTopics() {
        return ResponseEntity.ok(helpService.getAllTopics());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<HelpTopicResponse> getTopic(@PathVariable String slug) {
        return helpService.getTopicBySlug(slug)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
