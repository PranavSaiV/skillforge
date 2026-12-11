package com.skillforge.backend.service;

import com.skillforge.backend.dto.CourseDto;
import com.skillforge.backend.dto.CourseRequest;
import com.skillforge.backend.exception.ResourceNotFoundException;
import com.skillforge.backend.model.AppUser;
import com.skillforge.backend.model.Course;
import com.skillforge.backend.model.Quiz;
import com.skillforge.backend.repository.CourseRepository;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.QuizRepository;
import com.skillforge.backend.repository.TopicRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizRepository quizRepository;
    private final TopicRepository topicRepository;

    public CourseDto create(CourseRequest request, AppUser instructor) {
        Course saved = courseRepository.save(Course.builder()
                .title(request.title())
                .difficultyLevel(normalizeDifficulty(request.difficultyLevel()))
                .instructor(instructor)
                .build());
        return toDto(saved);
    }

    public List<CourseDto> list() {
        return courseRepository.findAll().stream().map(this::toDto).toList();
    }

    public List<CourseDto> listForInstructor(AppUser instructor) {
        return courseRepository.findByInstructorId(instructor.getId()).stream().map(this::toDto).toList();
    }

    public CourseDto update(Long id, CourseRequest request, AppUser instructor) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new ResourceNotFoundException("Course not found for instructor.");
        }

        course.setTitle(request.title());
        course.setDifficultyLevel(normalizeDifficulty(request.difficultyLevel()));
        return toDto(courseRepository.save(course));
    }

    @Transactional
    public void delete(Long id, AppUser instructor) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new ResourceNotFoundException("Course not found for instructor.");
        }

        // Delete attempts first, then quizzes, to satisfy FK constraints.
        List<Quiz> quizzes = quizRepository.findByCourseId(id);
        quizzes.forEach(quiz -> quizAttemptRepository.deleteByQuizId(quiz.getId()));
        quizzes.forEach(quizRepository::delete);
        // Cascade delete topics
        topicRepository.findByCourseId(id).forEach(topicRepository::delete);
        // Now delete course
        courseRepository.delete(course);
    }

    public Course getById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
    }

    private CourseDto toDto(Course course) {
        return new CourseDto(course.getId(), course.getTitle(), course.getInstructor().getId(), course.getDifficultyLevel());
    }

    private String normalizeDifficulty(String difficultyLevel) {
        if (difficultyLevel == null || difficultyLevel.isBlank()) {
            return "MEDIUM";
        }

        String normalized = difficultyLevel.trim().toUpperCase();
        return switch (normalized) {
            case "EASY", "MEDIUM", "HARD" -> normalized;
            default -> "MEDIUM";
        };
    }
}
