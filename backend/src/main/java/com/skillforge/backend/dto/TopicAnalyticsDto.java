package com.skillforge.backend.dto;

public record TopicAnalyticsDto(
        String topic,
        long attempts,
        double averageScorePercent,
        long uniqueStudents,
        long lowScoreAttempts
) {
}