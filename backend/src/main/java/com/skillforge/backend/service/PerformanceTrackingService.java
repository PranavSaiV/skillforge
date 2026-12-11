package com.skillforge.backend.service;

import com.skillforge.backend.dto.StudentProgressDto;
import com.skillforge.backend.dto.TopicPerformanceDto;
import com.skillforge.backend.model.AppUser;
import com.skillforge.backend.model.QuizAttempt;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerformanceTrackingService {

    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;

    /**
     * Get comprehensive performance tracking for a student
     */
    public StudentProgressDto getStudentProgress(Long studentId) {
        AppUser student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);

        if (attempts.isEmpty()) {
            return new StudentProgressDto(
                    studentId,
                    student.getName(),
                    0,
                    0.0,
                    0.0,
                    "BEGINNER",
                    "EASY",
                    List.of(),
                    null,
                    null
            );
        }

        double averageScore = calculateAverageScore(attempts);
        double progressTrend = calculateProgressTrend(attempts);
        String currentLevel = determineLevel(averageScore);
        List<TopicPerformanceDto> topicPerformance = analyzeTopicPerformance(attempts);

        QuizAttempt lastAttempt = attempts.get(0);

        return new StudentProgressDto(
                studentId,
                student.getName(),
                attempts.size(),
                averageScore,
                progressTrend,
                currentLevel,
                recommendNextDifficulty(averageScore),
                topicPerformance,
                lastAttempt.getQuiz().getId(),
                lastAttempt.getQuiz().getTitle()
        );
    }

    /**
     * Analyze performance by topic
     */
    public List<TopicPerformanceDto> analyzeTopicPerformance(List<QuizAttempt> attempts) {
        Map<String, List<QuizAttempt>> byTopic = attempts.stream()
                .collect(Collectors.groupingBy(a -> a.getQuiz().getTopic()));

        return byTopic.entrySet().stream()
                .map(entry -> {
                    String topic = entry.getKey();
                    List<QuizAttempt> topicAttempts = entry.getValue();

                    double avgScore = topicAttempts.stream()
                            .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                            .average()
                            .orElse(0);

                    int correctAnswers = topicAttempts.stream().mapToInt(QuizAttempt::getScore).sum();
                    int totalQuestions = topicAttempts.stream().mapToInt(QuizAttempt::getTotal).sum();

                    return new TopicPerformanceDto(
                            topicAttempts.get(0).getQuiz().getTopicId(),
                            topic,
                            topicAttempts.size(),
                            avgScore,
                            correctAnswers,
                            totalQuestions,
                            determineProficiency(avgScore)
                    );
                })
                .sorted(Comparator.comparingDouble(TopicPerformanceDto::averageScore))
                .collect(Collectors.toList());
    }

    /**
     * Calculate average score as percentage
     */
    private double calculateAverageScore(List<QuizAttempt> attempts) {
        return attempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);
    }

    /**
     * Calculate progress trend over recent attempts (positive = improving)
     */
    private double calculateProgressTrend(List<QuizAttempt> attempts) {
        if (attempts.size() < 2) {
            return 0.0;
        }

        // Compare first 5 recent attempts vs previous attempts
        List<QuizAttempt> recent = attempts.stream().limit(5).collect(Collectors.toList());
        List<QuizAttempt> older = attempts.stream().skip(5).limit(5).collect(Collectors.toList());

        if (older.isEmpty()) {
            return 0.0;
        }

        double recentAvg = recent.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        double olderAvg = older.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        return recentAvg - olderAvg;
    }

    /**
     * Determine proficiency level
     */
    private String determineProficiency(double avgScore) {
        if (avgScore >= 85) {
            return "EXPERT";
        }
        if (avgScore >= 70) {
            return "PROFICIENT";
        }
        if (avgScore >= 50) {
            return "DEVELOPING";
        }
        return "BEGINNER";
    }

    /**
     * Determine overall level
     */
    private String determineLevel(double avgScore) {
        if (avgScore >= 85) {
            return "ADVANCED";
        }
        if (avgScore >= 70) {
            return "INTERMEDIATE";
        }
        if (avgScore >= 50) {
            return "FOUNDATIONAL";
        }
        return "BEGINNER";
    }

    /**
     * Recommend next difficulty based on average score
     */
    private String recommendNextDifficulty(double avgScore) {
        if (avgScore >= 80) {
            return "HARD";
        }
        if (avgScore >= 55) {
            return "MEDIUM";
        }
        return "EASY";
    }

    /**
     * Get weak topics (below 60% average)
     */
    public List<TopicPerformanceDto> getWeakTopics(Long studentId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);
        return analyzeTopicPerformance(attempts).stream()
                .filter(tp -> tp.averageScore() < 60)
                .collect(Collectors.toList());
    }

    /**
     * Get strong topics (above 80% average)
     */
    public List<TopicPerformanceDto> getStrongTopics(Long studentId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);
        return analyzeTopicPerformance(attempts).stream()
                .filter(tp -> tp.averageScore() >= 80)
                .collect(Collectors.toList());
    }
}
