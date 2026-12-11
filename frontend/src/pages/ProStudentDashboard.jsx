import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardLayout, ProCard, StatCard, ProButton, ProgressBar, Badge } from '../components/ProComponents';

export default function ProStudentDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [nextLesson, setNextLesson] = useState(null);
  const [learningPath, setLearningPath] = useState([]);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [attemptResult, setAttemptResult] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [a, q, h, c, t, n, l] = await Promise.all([
        api.get('/student/performance').catch(() => ({ data: {} })),
        api.get('/student/quizzes').catch(() => ({ data: [] })),
        api.get('/student/attempts').catch(() => ({ data: [] })),
        api.get('/courses/admin/all').catch(() => ({ data: [] })),
        api.get('/student/performance/topics').catch(() => ({ data: [] })),
        api.get('/student/next-lesson').catch(() => ({ data: null })),
        api.get('/student/learning-path').catch(() => ({ data: [] })),
      ]);

      setAnalytics(a.data || {});
      setQuizzes(q.data || []);
      setAttempts(h.data || []);
      setCourses(c.data || []);
      setTopicPerformance(t.data || []);
      setNextLesson(n.data || null);
      setLearningPath(l.data || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openQuiz = async (id) => {
    try {
      const { data } = await api.get(`/student/quizzes/${id}`);
      setActiveQuiz(data);
      setAnswers({});
      setAttemptResult(null);
    } catch (error) {
      console.error('Error opening quiz:', error);
    }
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    try {
      const payload = {
        answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [Number(k), v])),
      };
      const { data } = await api.post(`/student/quizzes/${activeQuiz.id}/submit`, payload);
      setAttemptResult(data);
      load();
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Student Dashboard" subtitle="Loading your learning workspace">
        <ProCard glow>
          <p className="text-slate-600">Loading...</p>
        </ProCard>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Track progress, access courses, and complete adaptive quizzes"
    >
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📝" label="Total Attempts" value={analytics?.totalAttemptsCount || attempts.length || 0} color="blue" />
        <StatCard
          icon="⭐"
          label="Average Score"
          value={analytics?.averageScorePercent ? `${analytics.averageScorePercent.toFixed(1)}%` : '-'}
          color="green"
        />
        <StatCard icon="📊" label="Current Level" value={analytics?.currentLevel || 'BEGINNER'} color="purple" />
        <StatCard icon="📚" label="Courses" value={courses.length} color="orange" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <ProCard glow>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Learning Control Center</h2>
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Available Quizzes</p>
              <p className="text-2xl font-black text-slate-800 mt-1">{quizzes.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Recent Trend</p>
              <p className="text-lg font-bold text-slate-800 mt-1">
                {(analytics?.progressTrend || 0) > 0 ? 'Improving' : (analytics?.progressTrend || 0) < 0 ? 'Needs Focus' : 'Stable'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <ProButton
                variant="primary"
                onClick={() => quizzes[0] && openQuiz(quizzes[0].id)}
                disabled={quizzes.length === 0}
              >
                Start Quiz
              </ProButton>
              <ProButton variant="secondary">Review</ProButton>
            </div>
          </div>
        </ProCard>

        <ProCard className="lg:col-span-2" glow>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Topic-wise Performance</h2>
            <Badge variant="info" label={`${topicPerformance.length} topics`} />
          </div>
          {topicPerformance.length === 0 ? (
            <p className="text-slate-500">No topic analytics yet. Attempt quizzes to see progress.</p>
          ) : (
            <div className="space-y-3">
              {topicPerformance.slice(0, 4).map((topic) => (
                <div key={topic.topicId} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-slate-800">{topic.topicName}</p>
                      <p className="text-sm text-slate-500">{topic.quizzesAttempted || 0} quizzes attempted</p>
                    </div>
                    <Badge
                      variant={
                        topic.proficiencyLevel === 'EXPERT' || topic.proficiencyLevel === 'PROFICIENT'
                          ? 'success'
                          : topic.proficiencyLevel === 'DEVELOPING'
                          ? 'warning'
                          : 'danger'
                      }
                      label={topic.proficiencyLevel || 'BEGINNER'}
                    />
                  </div>
                  <ProgressBar value={topic.averageScore || 0} max={100} color="blue" />
                </div>
              ))}
            </div>
          )}
        </ProCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <ProCard glow>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Recommended Next Lesson</h2>
          {!nextLesson ? (
            <p className="text-slate-500">No recommendation available yet.</p>
          ) : (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-xs uppercase tracking-wide text-sky-700 font-semibold mb-1">Next Challenge</p>
              <p className="text-3xl font-black text-slate-800 mb-2">{nextLesson.recommendedQuizTitle || nextLesson.topic || 'Practice Quiz'}</p>
              <p className="text-slate-700 mb-2">{nextLesson.reason || 'Focus on your weak topic to improve retention.'}</p>
              <div className="flex gap-2">
                <Badge variant="info" label={nextLesson.recommendedTopic || nextLesson.topic || 'General'} />
                <Badge variant="warning" label={nextLesson.difficulty || 'MEDIUM'} />
              </div>
            </div>
          )}
        </ProCard>

        <ProCard glow>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Your Learning Path</h2>
          {learningPath.length === 0 ? (
            <p className="text-slate-500">Learning path will appear after a few quiz attempts.</p>
          ) : (
            <div className="space-y-3">
              {learningPath.slice(0, 4).map((item, index) => (
                <div key={`${item}-${index}`} className="flex gap-3 items-start rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold flex items-center justify-center">
                    {index + 1}
                  </div>
                  <p className="text-slate-700 pt-0.5">{item}</p>
                </div>
              ))}
            </div>
          )}
        </ProCard>
      </div>

      <ProCard className="mb-8" glow>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Course Library</h2>
          <Badge label={`${courses.length} courses`} variant="info" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.length === 0 ? (
            <div className="col-span-full p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
              <p className="text-slate-500">No courses published yet. Ask your instructor to add courses.</p>
            </div>
          ) : (
            courses.map((course) => (
              <div key={course.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-indigo-300 transition">
                <p className="text-lg font-bold text-slate-800">{course.title}</p>
                <p className="text-sm text-slate-600 mt-1 line-clamp-2">{course.description || 'No description added yet.'}</p>
                <div className="mt-3">
                  <Badge label={course.topic || 'General'} size="sm" variant="default" />
                </div>
              </div>
            ))
          )}
        </div>
      </ProCard>

      {attempts.length > 0 && (
        <ProCard className="mb-8" glow>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Recent Practice Sessions</h2>
            <Badge label={`${attempts.length} attempts`} variant="info" />
          </div>
          <div className="space-y-3">
            {attempts.slice(0, 6).map((attempt) => (
              <div key={attempt.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-indigo-300 transition">
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-lg">{attempt.quizTitle}</p>
                  <p className="text-slate-500 text-sm mt-1">{attempt.topic}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-lg font-black text-indigo-600">{attempt.scorePercent}%</p>
                  <Badge label={attempt.difficulty || 'MEDIUM'} size="sm" variant="warning" />
                </div>
              </div>
            ))}
          </div>
        </ProCard>
      )}

      {!activeQuiz && (
        <ProCard glow>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Quiz Bank</h2>
            <Badge label={`${quizzes.length} quizzes`} variant="success" />
          </div>
          <div className="space-y-3">
            {quizzes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500">No quizzes available yet.</p>
              </div>
            ) : (
              quizzes.map((quiz) => (
                <div key={quiz.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-indigo-300 transition">
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-lg">{quiz.title}</p>
                    <p className="text-slate-500 text-sm mt-1">{quiz.topic}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge label={quiz.difficulty || 'MEDIUM'} size="sm" variant="warning" />
                    <ProButton variant="primary" size="sm" onClick={() => openQuiz(quiz.id)}>
                      Start
                    </ProButton>
                  </div>
                </div>
              ))
            )}
          </div>
        </ProCard>
      )}

      {activeQuiz && (
        <ProCard className="mt-8" glow>
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-3xl font-black text-slate-800">{activeQuiz.title}</h3>
              <p className="text-slate-500 mt-2">{activeQuiz.topic}</p>
            </div>
            <button onClick={() => setActiveQuiz(null)} className="text-slate-500 hover:text-slate-700 transition text-2xl font-bold">
              ✕
            </button>
          </div>

          <div className="mb-8">
            <ProgressBar
              value={Object.keys(answers).length}
              max={activeQuiz.questions.length}
              label={`Progress: ${Object.keys(answers).length}/${activeQuiz.questions.length} answered`}
              color="blue"
            />
          </div>

          <div className="space-y-6">
            {activeQuiz.questions.map((q, index) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-5 bg-slate-50">
                <p className="font-bold text-slate-800 mb-4 text-lg">{index + 1}. {q.prompt}</p>
                <div className="space-y-3">
                  {['A', 'B', 'C', 'D'].map((letter) => {
                    const optionText = q[`option${letter}`];
                    const isSelected = answers[q.id] === letter;
                    return (
                      <label
                        key={letter}
                        className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition ${
                          isSelected
                            ? 'bg-indigo-50 border border-indigo-300 ring-1 ring-indigo-200'
                            : 'bg-white border border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={letter}
                          checked={isSelected}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
                          className="w-5 h-5 accent-indigo-600"
                        />
                        <span className="text-slate-700 font-semibold">
                          <strong className="text-indigo-600">{letter}.</strong> {optionText}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {!attemptResult ? (
            <ProButton onClick={submitQuiz} variant="primary" size="lg" className="w-full mt-8">
              Submit Quiz
            </ProButton>
          ) : (
            <div className="mt-8 p-6 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-2xl font-black text-emerald-700 mb-2">Result</p>
              <p className="text-slate-700 text-lg font-bold mb-1">You scored {attemptResult.scorePercent}%</p>
              <p className="text-slate-600">{attemptResult.correct} correct out of {attemptResult.total} questions</p>
            </div>
          )}
        </ProCard>
      )}
    </DashboardLayout>
  );
}
