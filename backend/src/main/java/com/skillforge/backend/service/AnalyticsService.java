package com.skillforge.backend.service;

import com.skillforge.backend.dto.DashboardMetricsDto;
import com.skillforge.backend.dto.TopicAnalyticsDto;
import com.skillforge.backend.model.QuizAttempt;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.QuizRepository;
import com.skillforge.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final UserRepository userRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public DashboardMetricsDto instructorMetrics() {
        List<QuizAttempt> attempts = quizAttemptRepository.findAll();
        double avg = attempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        return new DashboardMetricsDto(
                userRepository.findAll().stream().filter(u -> u.getRole().name().equals("STUDENT")).count(),
                quizRepository.count(),
                attempts.size(),
                avg
        );
    }

    public Map<String, Object> studentMetrics(Long studentId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);
        double avg = attempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        return Map.of(
                "attemptCount", attempts.size(),
                "averageScorePercent", avg,
                "adaptiveRecommendation", attempts.isEmpty() ? "EASY" :
                        (avg >= 80 ? "HARD" : (avg >= 55 ? "MEDIUM" : "EASY"))
        );
    }

    public Map<String, Object> instructorTopicAnalytics() {
        List<QuizAttempt> attempts = quizAttemptRepository.findAll();

        List<TopicAnalyticsDto> topicAnalytics = attempts.stream()
                .filter(a -> a.getQuiz() != null && a.getQuiz().getTopic() != null)
                .collect(Collectors.groupingBy(a -> a.getQuiz().getTopic()))
                .entrySet()
                .stream()
                .map(entry -> {
                    List<QuizAttempt> topicAttempts = entry.getValue();
                    double avg = topicAttempts.stream()
                            .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                            .average()
                            .orElse(0);
                    long uniqueStudents = topicAttempts.stream()
                            .map(QuizAttempt::getStudent)
                            .filter(Objects::nonNull)
                            .map(student -> student.getId())
                            .filter(Objects::nonNull)
                            .distinct()
                            .count();
                    long lowScoreAttempts = topicAttempts.stream()
                            .filter(a -> a.getTotal() > 0 && ((a.getScore() * 100.0 / a.getTotal()) < 60))
                            .count();
                    return new TopicAnalyticsDto(
                            entry.getKey(),
                            topicAttempts.size(),
                            avg,
                            uniqueStudents,
                            lowScoreAttempts
                    );
                })
                .toList();

        List<TopicAnalyticsDto> weakestTopics = topicAnalytics.stream()
                .sorted(Comparator.comparingDouble(TopicAnalyticsDto::averageScorePercent))
                .limit(5)
                .toList();

        List<TopicAnalyticsDto> strongestTopics = topicAnalytics.stream()
                .sorted(Comparator.comparingDouble(TopicAnalyticsDto::averageScorePercent).reversed())
                .limit(5)
                .toList();

        Map<String, Long> difficultyDistribution = attempts.stream()
                .filter(a -> a.getQuiz() != null && a.getQuiz().getDifficulty() != null)
                .collect(Collectors.groupingBy(
                        a -> a.getQuiz().getDifficulty().name(),
                        Collectors.counting()
                ));

        return Map.of(
                "topicsTracked", topicAnalytics.size(),
                "topicAnalytics", topicAnalytics,
                "weakestTopics", weakestTopics,
                "strongestTopics", strongestTopics,
                "difficultyDistribution", difficultyDistribution
        );
    }
}
