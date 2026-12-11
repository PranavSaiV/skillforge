import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardLayout, ProCard, StatCard, ProButton, Badge, ProgressBar } from '../components/ProComponents';

const quizFormInitial = {
  title: '',
  topic: '',
  difficulty: 'MEDIUM',
  questionCount: 5,
};

export default function ProInstructorDashboard() {
  const [metrics, setMetrics] = useState({});
  const [quizzes, setQuizzes] = useState([]);
  const [students, setStudents] = useState([]);
  const [topicAnalytics, setTopicAnalytics] = useState([]);

  const [form, setForm] = useState(quizFormInitial);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [m, q, s, t] = await Promise.all([
        api.get('/instructor/analytics').catch(() => ({ data: {} })),
        api.get('/instructor/quizzes').catch(() => ({ data: [] })),
        api.get('/instructor/students/progress').catch(() => ({ data: [] })),
        api.get('/instructor/analytics/topics').catch(() => ({ data: {} })),
      ]);

      setMetrics(m.data || {});
      setQuizzes(q.data || []);
      setStudents(s.data || []);
      setTopicAnalytics(t.data?.topicAnalytics || []);
    } catch (error) {
      console.error('Error loading instructor dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const generateQuiz = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('Generating quiz with AI...');

    try {
      await api.post('/instructor/quizzes/generate', {
        ...form,
        questionCount: Number(form.questionCount),
      });
      setStatus('Quiz generated successfully');
      setForm(quizFormInitial);
      fetchData();
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      const message = error?.response?.data?.message || 'Quiz generation failed';
      setStatus(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Instructor Dashboard" subtitle="Loading your teaching workspace">
        <ProCard glow>
          <p className="text-slate-600">Loading...</p>
        </ProCard>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Instructor Dashboard"
      subtitle="Manage courses, generate quizzes, and monitor student performance"
    >
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="👥" label="Students" value={metrics?.totalStudents || students.length || 0} color="blue" />
        <StatCard icon="📝" label="Quizzes" value={metrics?.totalQuizzes || quizzes.length || 0} color="green" />
        <StatCard icon="📊" label="Attempts" value={metrics?.totalAttempts || 0} color="purple" />
        <StatCard
          icon="⭐"
          label="Avg Score"
          value={metrics?.averageScorePercent ? `${metrics.averageScorePercent.toFixed(1)}%` : '0.0%'}
          color="orange"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <ProCard glow>
          <h2 className="text-2xl font-bold text-slate-800 mb-5">AI Quiz Generator</h2>
          <form onSubmit={generateQuiz} className="space-y-4">
            <input
              className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400 focus:border-indigo-400 focus:outline-none"
              placeholder="Quiz title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400 focus:border-indigo-400 focus:outline-none"
              placeholder="Topic"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                className="px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400 focus:outline-none"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
              <select
                className="px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400 focus:outline-none"
                value={form.questionCount}
                onChange={(e) => setForm({ ...form, questionCount: e.target.value })}
              >
                {[3, 5, 7, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>{n} questions</option>
                ))}
              </select>
            </div>

            <ProButton type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? 'Generating...' : 'Generate Quiz'}
            </ProButton>

            {status && (
              <div className={`rounded-lg p-3 text-sm font-semibold ${
                status.toLowerCase().includes('failed') || status.toLowerCase().includes('error')
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : status.toLowerCase().includes('success')
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}>
                {status}
              </div>
            )}
          </form>
        </ProCard>

        <ProCard className="lg:col-span-2" glow>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Student Progress Snapshot</h2>
            <Badge variant="info" label={`${students.length} students`} />
          </div>

          {students.length === 0 ? (
            <p className="text-slate-500">No students enrolled yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {students.slice(0, 10).map((student) => {
                const avg = student.overallAverageScore || 0;
                return (
                  <div key={student.studentId} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-800">{student.studentName}</p>
                        <p className="text-xs text-slate-500">{student.studentEmail}</p>
                      </div>
                      <Badge
                        size="sm"
                        variant={avg >= 75 ? 'success' : avg >= 60 ? 'warning' : 'danger'}
                        label={student.progressStatus ? student.progressStatus.replaceAll('_', ' ') : 'N/A'}
                      />
                    </div>
                    <div className="mt-3">
                      <ProgressBar value={avg} max={100} color={avg >= 75 ? 'green' : avg >= 60 ? 'orange' : 'red'} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                      <span>Quizzes: {student.totalQuizzesAttempted || 0}</span>
                      <span>Avg: {avg.toFixed(1)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ProCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <ProCard glow>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Topic Health</h2>
            <Badge variant="info" label={`${topicAnalytics.length} topics`} />
          </div>
          {topicAnalytics.length === 0 ? (
            <p className="text-slate-500">No topic analytics yet.</p>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {topicAnalytics.slice(0, 8).map((topic, idx) => {
                const score = topic.averageScorePercent || 0;
                return (
                  <div key={`${topic.topic}-${idx}`} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-slate-800">{topic.topic}</p>
                      <p className="text-sm font-bold text-indigo-600">{score.toFixed(1)}%</p>
                    </div>
                    <ProgressBar value={score} max={100} color={score >= 75 ? 'green' : score >= 60 ? 'orange' : 'red'} />
                    <p className="text-xs text-slate-500 mt-2">{topic.attempts || 0} attempts</p>
                  </div>
                );
              })}
            </div>
          )}
        </ProCard>

        <ProCard glow>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Quiz Bank</h2>
            <Badge variant="success" label={`${quizzes.length} quizzes`} />
          </div>

          {quizzes.length === 0 ? (
            <p className="text-slate-500">No quizzes generated yet.</p>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-800">{quiz.title}</p>
                      <p className="text-sm text-slate-500 mt-1">{quiz.topic}</p>
                    </div>
                    <Badge variant="warning" size="sm" label={quiz.difficulty || 'MEDIUM'} />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Questions: {quiz.questionCount ?? quiz.questions?.length ?? 0}</p>
                </div>
              ))}
            </div>
          )}
        </ProCard>
      </div>
    </DashboardLayout>
  );
}
