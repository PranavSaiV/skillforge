package com.skillforge.backend.dto;

import java.util.List;

public record StudentProgressDto(
        Long studentId,
        String studentName,
        int totalAttemptsCount,
        double averageScorePercent,
        double progressTrend,
        String currentLevel,
        String nextRecommendedDifficulty,
        List<TopicPerformanceDto> topicPerformance,
        Long lastAttemptedQuizId,
        String lastAttemptedQuizTitle
) {
}
