package com.skillforge.backend.controller;

import com.skillforge.backend.dto.AttemptResultDto;
import com.skillforge.backend.dto.LearningMaterialDto;
import com.skillforge.backend.dto.NextLessonRecommendationDto;
import com.skillforge.backend.dto.QuizDto;
import com.skillforge.backend.dto.StudentProgressDto;
import com.skillforge.backend.dto.SubmitAttemptRequest;
import com.skillforge.backend.dto.TopicPerformanceDto;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.service.AdaptiveLearningService;
import com.skillforge.backend.service.AnalyticsService;
import com.skillforge.backend.service.LearningMaterialService;
import com.skillforge.backend.service.PerformanceTrackingService;
import com.skillforge.backend.service.QuizService;
import com.skillforge.backend.service.SecurityContextService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final QuizService quizService;
    private final LearningMaterialService learningMaterialService;
    private final SecurityContextService securityContextService;
    private final AnalyticsService analyticsService;
    private final PerformanceTrackingService performanceTrackingService;
    private final AdaptiveLearningService adaptiveLearningService;
    private final QuizAttemptRepository quizAttemptRepository;

    @GetMapping("/quizzes")
    public ResponseEntity<List<QuizDto>> quizzes() {
        return ResponseEntity.ok(quizService.listAllQuizzes());
    }

    @GetMapping("/materials")
    public ResponseEntity<List<LearningMaterialDto>> materials() {
        return ResponseEntity.ok(learningMaterialService.listForStudents());
    }

    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<QuizDto> quiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(quizService.getQuiz(quizId));
    }

    @PostMapping("/quizzes/{quizId}/submit")
    public ResponseEntity<AttemptResultDto> submit(@PathVariable Long quizId,
                                                    @Valid @RequestBody SubmitAttemptRequest request) {
        return ResponseEntity.ok(quizService.submitAttempt(quizId, request, securityContextService.currentUser()));
    }

    @GetMapping("/attempts")
    public ResponseEntity<List<AttemptResultDto>> attempts() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(quizService.studentAttempts(studentId));
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> analytics() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(analyticsService.studentMetrics(studentId));
    }

    @GetMapping("/performance")
    public ResponseEntity<StudentProgressDto> getPerformance() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(performanceTrackingService.getStudentProgress(studentId));
    }

    @GetMapping("/performance/topics")
    public ResponseEntity<List<TopicPerformanceDto>> getTopicPerformance() {
        Long studentId = securityContextService.currentUser().getId();
        var attempts = quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId);
        return ResponseEntity.ok(performanceTrackingService.analyzeTopicPerformance(attempts));
    }

    @GetMapping("/weak-topics")
    public ResponseEntity<List<TopicPerformanceDto>> getWeakTopics() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(performanceTrackingService.getWeakTopics(studentId));
    }

    @GetMapping("/strong-topics")
    public ResponseEntity<List<TopicPerformanceDto>> getStrongTopics() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(performanceTrackingService.getStrongTopics(studentId));
    }

    @GetMapping("/next-lesson")
    public ResponseEntity<NextLessonRecommendationDto> getNextLessonRecommendation() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(adaptiveLearningService.getNextLessonRecommendation(studentId));
    }

    @GetMapping("/learning-path")
    public ResponseEntity<List<String>> getLearningPath() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(adaptiveLearningService.getLearningPath(studentId));
    }

    @GetMapping("/adaptive-difficulty")
    public ResponseEntity<String> getAdaptiveDifficulty() {
        Long studentId = securityContextService.currentUser().getId();
        return ResponseEntity.ok(adaptiveLearningService.getAdaptiveDifficulty(studentId));
    }
}
