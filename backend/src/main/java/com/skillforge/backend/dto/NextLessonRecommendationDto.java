package com.skillforge.backend.dto;

public record NextLessonRecommendationDto(
        Long recommendedQuizId,
        String recommendedQuizTitle,
        String recommendedTopic,
        String difficulty,
        String reason,
        int estimatedDurationMinutes,
        String learningPath
) {
}
