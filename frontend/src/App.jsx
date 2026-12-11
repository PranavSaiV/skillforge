import { Navigate, Route, Routes } from 'react-router-dom';
import { ProHeader } from './components/ProHeader';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import ProStudentDashboard from './pages/ProStudentDashboard';
import ProInstructorDashboard from './pages/ProInstructorDashboard';
import StudentQuizzesPage from './pages/StudentQuizzesPage';
import StudentAnalyticsPage from './pages/StudentAnalyticsPage';
import StudentRecommendationsPage from './pages/StudentRecommendationsPage';
import StudentLearningPathPage from './pages/StudentLearningPathPage';
import InstructorCoursesPage from './pages/InstructorCoursesPage';
import InstructorQuizzesPage from './pages/InstructorQuizzesPage';
import InstructorMaterialsPage from './pages/InstructorMaterialsPage';
import InstructorStudentsPage from './pages/InstructorStudentsPage';
import InstructorAnalyticsPage from './pages/InstructorAnalyticsPage';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f3f5fb]">
      <ProHeader />
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route
          path="/student"
          element={
            <ProtectedRoute role="STUDENT">
              <ProStudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/quizzes"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentQuizzesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/analytics"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/recommendations"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentRecommendationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/learning-path"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentLearningPathPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <ProInstructorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/courses"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <InstructorCoursesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/quizzes"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <InstructorQuizzesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/materials"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <InstructorMaterialsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/students"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <InstructorStudentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/analytics"
          element={
            <ProtectedRoute role="INSTRUCTOR">
              <InstructorAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
