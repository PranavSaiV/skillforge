package com.skillforge.backend.service;

import com.skillforge.backend.dto.NextLessonRecommendationDto;
import com.skillforge.backend.dto.TopicPerformanceDto;
import com.skillforge.backend.model.Quiz;
import com.skillforge.backend.model.QuizAttempt;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdaptiveLearningService {

    private final PerformanceTrackingService performanceTrackingService;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    /**
     * Generate next lesson recommendation for a student
     */
    public NextLessonRecommendationDto getNextLessonRecommendation(Long studentId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);

        if (attempts.isEmpty()) {
            // First time - recommend easiest quiz
            Quiz quiz = quizRepository.findAll().stream()
                    .filter(q -> "EASY".equals(q.getDifficulty().name()))
                    .findFirst()
                    .orElseGet(() -> quizRepository.findAll().stream().findFirst().orElse(null));

            if (quiz == null) {
                throw new RuntimeException("No quizzes available");
            }

            return createRecommendation(quiz, "START_LEARNING", "Begin with the fundamentals", "Learning Path: Fundamentals");
        }

        // Get weak topics to focus on
        List<TopicPerformanceDto> weakTopics = performanceTrackingService.getWeakTopics(studentId);

        if (!weakTopics.isEmpty()) {
            // Recommend quiz on weakest topic
            TopicPerformanceDto weakestTopic = weakTopics.get(0);
            Quiz recommendedQuiz = findQuizByTopic(weakestTopic.topicName(), "EASY");

            if (recommendedQuiz != null) {
                return createRecommendation(
                        recommendedQuiz,
                        "REINFORCE_WEAK_TOPIC",
                        "Focus on your weak area: " + weakestTopic.topicName(),
                        "Learning Path: Remedial -> Mastery"
                );
            }
        }

        // Calculate average performance
        double avgScore = attempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        // Get next difficulty level quiz
        String nextDifficulty = getNextDifficulty(avgScore);
        Quiz recommendedQuiz = quizRepository.findAll().stream()
                .filter(q -> nextDifficulty.equals(q.getDifficulty().name()))
                .findFirst()
                .orElseGet(() -> quizRepository.findAll().stream().findFirst().orElse(null));

        if (recommendedQuiz == null) {
            throw new RuntimeException("No quizzes available for difficulty " + nextDifficulty);
        }

        return createRecommendation(
                recommendedQuiz,
                "PROGRESSIVE_CHALLENGE",
                "You're ready for the next level: " + nextDifficulty,
                "Learning Path: Current -> Advanced"
        );
    }

    /**
     * Find quiz by topic and difficulty
     */
    private Quiz findQuizByTopic(String topic, String difficulty) {
        return quizRepository.findAll().stream()
                .filter(q -> topic.equalsIgnoreCase(q.getTopic()) && difficulty.equals(q.getDifficulty().name()))
                .findFirst()
                .orElseGet(() -> quizRepository.findAll().stream()
                        .filter(q -> topic.equalsIgnoreCase(q.getTopic()))
                        .findFirst()
                        .orElse(null));
    }

    /**
     * Create recommendation DTO
     */
    private NextLessonRecommendationDto createRecommendation(Quiz quiz, String reason, String reasonText, String learningPath) {
        return new NextLessonRecommendationDto(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getTopic(),
                quiz.getDifficulty().name(),
                reasonText,
                estimateDuration(quiz),
                learningPath
        );
    }

    /**
     * Get next difficulty level based on average score
     */
    private String getNextDifficulty(double avgScore) {
        if (avgScore >= 80) {
            return "HARD";
        }
        if (avgScore >= 55) {
            return "MEDIUM";
        }
        return "EASY";
    }

    /**
     * Estimate time to complete a quiz (in minutes)
     */
    private int estimateDuration(Quiz quiz) {
        int questionCount = quiz.getQuestions().size();
        return Math.max(5, questionCount * 2); // 2 minutes per question
    }

    /**
     * Adjust quiz difficulty based on performance
     */
    public String getAdaptiveDifficulty(Long studentId) {
        List<QuizAttempt> recentAttempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId)
                .stream()
                .limit(5)
                .toList();

        if (recentAttempts.isEmpty()) {
            return "EASY";
        }

        double recentAvg = recentAttempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);

        if (recentAvg >= 85) {
            return "HARD";
        }
        if (recentAvg >= 65) {
            return "MEDIUM";
        }
        return "EASY";
    }

    /**
     * Get learning path recommendation based on performance
     */
    public List<String> getLearningPath(Long studentId) {
        List<TopicPerformanceDto> strongTopics = performanceTrackingService.getStrongTopics(studentId);
        List<TopicPerformanceDto> weakTopics = performanceTrackingService.getWeakTopics(studentId);

        List<String> path = new java.util.ArrayList<>();
        path.add("Current Progress: " + performanceTrackingService.getStudentProgress(studentId).progressTrend() + "% trend");

        if (!weakTopics.isEmpty()) {
            path.add("Priority: Strengthen " + weakTopics.get(0).topicName());
        }

        if (!strongTopics.isEmpty()) {
            path.add("Strength: Mastery in " + strongTopics.get(0).topicName());
        }

        if (performanceTrackingService.getStudentProgress(studentId).progressTrend() > 0) {
            path.add("Direction: Keep progressing with harder challenges");
        } else {
            path.add("Direction: Consolidate fundamentals before advancing");
        }

        return path;
    }
}
