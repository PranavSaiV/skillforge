package com.skillforge.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record StudentDetailedProgressDto(
        Long studentId,
        String studentName,
        String studentEmail,
        int totalQuizzesAttempted,
        double overallAverageScore,
        int strongTopics,
        int weakTopics,
        LocalDateTime lastActivityDate,
        String progressStatus,
        List<TopicPerformanceDto> topicBreakdown,
        List<RecentAttemptDto> recentAttempts
) {
}
