package com.skillforge.backend.repository;

import com.skillforge.backend.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByStudentIdOrderByAttemptedAtDesc(Long studentId);
    void deleteByQuizId(Long quizId);
    long countByQuizId(Long quizId);

    @Query("""
            SELECT COALESCE(AVG(CASE WHEN qa.total = 0 THEN 0.0 ELSE (qa.score * 100.0 / qa.total) END), 0.0)
            FROM QuizAttempt qa
            WHERE qa.quiz.id = :quizId
            """)
    Double averageScorePercentByQuizId(@Param("quizId") Long quizId);
}
