package com.skillforge.backend.config;

import com.skillforge.backend.model.Course;
import com.skillforge.backend.model.Quiz;
import com.skillforge.backend.model.Topic;
import com.skillforge.backend.repository.CourseRepository;
import com.skillforge.backend.repository.QuizAttemptRepository;
import com.skillforge.backend.repository.QuizRepository;
import com.skillforge.backend.repository.TopicRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializationConfig {

    private final TopicRepository topicRepository;
    private final CourseRepository courseRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    @Bean
    public ApplicationRunner initializeDefaultData() {
        return args -> {
            log.info("Starting DataInitializationConfig...");

            // Remove legacy auto-generated courses created by older fallback logic.
            for (Course course : courseRepository.findByTitle("Default Course")) {
                Long courseId = course.getId();
                for (Quiz quiz : quizRepository.findByCourseId(courseId)) {
                    quizAttemptRepository.deleteByQuizId(quiz.getId());
                    quizRepository.delete(quiz);
                }
                topicRepository.findByCourseId(courseId).forEach(topicRepository::delete);
                courseRepository.delete(course);
                log.info("Removed legacy Default Course with ID: {}", courseId);
            }

            // Ensure default topic with ID 1 exists (required for quiz FK constraint)
            if (topicRepository.findById(1L).isEmpty()) {
                log.info("Topic ID 1 not found, creating default topic...");
                Topic defaultTopic = Topic.builder()
                        .id(1L)
                        .name("Default Topic")
                        .title("Default Topic")
                        .course(null)
                        .build();
                Topic savedTopic = topicRepository.save(defaultTopic);
                log.info("Created default topic with ID: {}", savedTopic.getId());
            } else {
                log.info("Topic ID 1 already exists, skipping initialization");
            }
            log.info("DataInitializationConfig completed");
        };
    }
}
