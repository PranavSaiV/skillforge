package com.skillforge.backend.controller;

import com.skillforge.backend.dto.DashboardMetricsDto;
import com.skillforge.backend.dto.GenerateQuizRequest;
import com.skillforge.backend.dto.LearningMaterialDto;
import com.skillforge.backend.dto.LearningMaterialRequest;
import com.skillforge.backend.dto.QuizDto;
import com.skillforge.backend.dto.StudentDetailedProgressDto;
import com.skillforge.backend.service.AnalyticsService;
import com.skillforge.backend.service.LearningMaterialService;
import com.skillforge.backend.service.QuizService;
import com.skillforge.backend.service.SecurityContextService;
import com.skillforge.backend.service.StudentProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/instructor")
@RequiredArgsConstructor
public class InstructorController {

    private final QuizService quizService;
    private final LearningMaterialService learningMaterialService;
    private final AnalyticsService analyticsService;
    private final SecurityContextService securityContextService;
    private final StudentProgressService studentProgressService;

    @PostMapping("/quizzes/generate")
    public ResponseEntity<QuizDto> generateQuiz(@Valid @RequestBody GenerateQuizRequest request) {
        return ResponseEntity.ok(quizService.generateQuiz(request, securityContextService.currentUser()));
    }

    @GetMapping("/quizzes")
    public ResponseEntity<List<QuizDto>> getQuizzes() {
        return ResponseEntity.ok(quizService.listAllQuizzes());
    }

    @DeleteMapping("/quizzes/{quizId}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long quizId) {
        quizService.deleteQuiz(quizId, securityContextService.currentUser());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/materials")
    public ResponseEntity<LearningMaterialDto> createMaterial(@Valid @RequestBody LearningMaterialRequest request) {
        return ResponseEntity.ok(learningMaterialService.create(request, securityContextService.currentUser()));
    }

    @GetMapping("/materials")
    public ResponseEntity<List<LearningMaterialDto>> listMaterials() {
        return ResponseEntity.ok(learningMaterialService.listForInstructor(securityContextService.currentUser()));
    }

    @DeleteMapping("/materials/{materialId}")
    public ResponseEntity<Void> deleteMaterial(@PathVariable Long materialId) {
        learningMaterialService.delete(materialId, securityContextService.currentUser());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/analytics")
    public ResponseEntity<DashboardMetricsDto> getAnalytics() {
        return ResponseEntity.ok(analyticsService.instructorMetrics());
    }

    @GetMapping("/analytics/topics")
    public ResponseEntity<Map<String, Object>> getTopicAnalytics() {
        return ResponseEntity.ok(analyticsService.instructorTopicAnalytics());
    }

    @GetMapping("/students/progress")
    public ResponseEntity<List<StudentDetailedProgressDto>> getAllStudentsProgress() {
        return ResponseEntity.ok(studentProgressService.getAllStudentsProgress());
    }

    @GetMapping("/students/{studentId}/progress")
    public ResponseEntity<StudentDetailedProgressDto> getStudentProgress(@PathVariable Long studentId) {
        return ResponseEntity.ok(studentProgressService.getStudentProgress(studentId));
    }

    @GetMapping("/students/needing-attention")
    public ResponseEntity<List<StudentDetailedProgressDto>> getStudentsNeedingAttention() {
        return ResponseEntity.ok(studentProgressService.getStudentsNeedingAttention());
    }

    @GetMapping("/students/top-performers")
    public ResponseEntity<List<StudentDetailedProgressDto>> getTopPerformers() {
        return ResponseEntity.ok(studentProgressService.getTopPerformers());
    }
}
