package com.skillforge.backend.dto;

import java.time.LocalDateTime;

public record RecentAttemptDto(
        Long attemptId,
        String quizTitle,
        String topic,
        double scorePercentage,
        LocalDateTime attemptedAt,
        String difficulty
) {
}
