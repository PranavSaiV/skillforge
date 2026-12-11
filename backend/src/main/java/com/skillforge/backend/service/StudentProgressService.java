package com.skillforge.backend.service;

import com.skillforge.backend.dto.StudentDetailedProgressDto;
import com.skillforge.backend.dto.RecentAttemptDto;
import com.skillforge.backend.dto.TopicPerformanceDto;
import com.skillforge.backend.model.AppUser;
import com.skillforge.backend.model.QuizAttempt;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentProgressService {

    private final UserRepository userRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final PerformanceTrackingService performanceTrackingService;

    /**
     * Get detailed progress for a specific student (for instructor view)
     */
    public StudentDetailedProgressDto getStudentProgress(Long studentId) {
        AppUser student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);

        double overallAvg = calculateOverallAverage(attempts);
        List<TopicPerformanceDto> topicBreakdown = performanceTrackingService.analyzeTopicPerformance(attempts);
        int strongTopics = (int) topicBreakdown.stream()
                .filter(tp -> tp.averageScore() >= 80)
                .count();
        int weakTopics = (int) topicBreakdown.stream()
                .filter(tp -> tp.averageScore() < 60)
                .count();

        LocalDateTime lastActivity = attempts.isEmpty() ? null : attempts.get(0).getAttemptedAt();
        String progressStatus = determineProgressStatus(attempts, overallAvg);

        List<RecentAttemptDto> recentAttempts = attempts.stream()
                .limit(10)
                .map(a -> new RecentAttemptDto(
                        a.getId(),
                        a.getQuiz().getTitle(),
                        a.getQuiz().getTopic(),
                        a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()),
                        a.getAttemptedAt(),
                        a.getQuiz().getDifficulty().name()
                ))
                .collect(Collectors.toList());

        return new StudentDetailedProgressDto(
                studentId,
                student.getName(),
                student.getEmail(),
                attempts.size(),
                overallAvg,
                strongTopics,
                weakTopics,
                lastActivity,
                progressStatus,
                topicBreakdown,
                recentAttempts
        );
    }

    /**
     * Get all students with their progress summary
     */
    public List<StudentDetailedProgressDto> getAllStudentsProgress() {
        return userRepository.findAll().stream()
                .filter(u -> "STUDENT".equals(u.getRole().name()))
                .map(student -> getStudentProgress(student.getId()))
                .collect(Collectors.toList());
    }

    /**
     * Calculate overall average score
     */
    private double calculateOverallAverage(List<QuizAttempt> attempts) {
        return attempts.stream()
                .mapToDouble(a -> a.getTotal() == 0 ? 0 : (a.getScore() * 100.0 / a.getTotal()))
                .average()
                .orElse(0);
    }

    /**
     * Determine progress status based on activity and performance
     */
    private String determineProgressStatus(List<QuizAttempt> attempts, double overallAvg) {
        if (attempts.isEmpty()) {
            return "NOT_STARTED";
        }

        // Check activity level (if last attempt was within 7 days)
        LocalDateTime lastAttempt = attempts.get(0).getAttemptedAt();
        LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);

        boolean recentlyActive = lastAttempt.isAfter(sevenDaysAgo);
        String activityStatus = recentlyActive ? "ACTIVE" : "INACTIVE";

        if (overallAvg >= 80) {
            return activityStatus + "_EXCELLENT";
        }
        if (overallAvg >= 65) {
            return activityStatus + "_GOOD";
        }
        if (overallAvg >= 50) {
            return activityStatus + "_DEVELOPING";
        }
        return activityStatus + "_NEEDS_SUPPORT";
    }

    /**
     * Get students who need attention (poor performance or inactive)
     */
    public List<StudentDetailedProgressDto> getStudentsNeedingAttention() {
        return getAllStudentsProgress().stream()
                .filter(sp -> {
                    boolean poorPerformance = sp.overallAverageScore() < 50;
                    boolean inactive = sp.lastActivityDate() != null &&
                            sp.lastActivityDate().isBefore(LocalDateTime.now().minusDays(14));
                    boolean notStarted = sp.progressStatus().equals("NOT_STARTED");
                    return poorPerformance || inactive || notStarted;
                })
                .collect(Collectors.toList());
    }

    /**
     * Get top performing students
     */
    public List<StudentDetailedProgressDto> getTopPerformers() {
        return getAllStudentsProgress().stream()
                .filter(sp -> sp.overallAverageScore() >= 80)
                .sorted((a, b) -> Double.compare(b.overallAverageScore(), a.overallAverageScore()))
                .limit(10)
                .collect(Collectors.toList());
    }
}
