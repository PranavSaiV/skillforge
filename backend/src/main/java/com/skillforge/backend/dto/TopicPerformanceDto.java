package com.skillforge.backend.dto;

public record TopicPerformanceDto(
        Long topicId,
        String topicName,
        int quizzesAttempted,
        double averageScore,
        int correctAnswers,
        int totalQuestions,
        String proficiencyLevel
) {
}
