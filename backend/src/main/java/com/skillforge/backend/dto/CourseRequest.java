package com.skillforge.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record CourseRequest(
        @NotBlank String title,
        String difficultyLevel,
        String description,
        String topic
) {
}
