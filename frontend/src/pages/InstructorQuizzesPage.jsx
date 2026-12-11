import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge, StatCard } from '../components/ProComponents';

export default function InstructorQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    topic: '',
    description: '',
    difficulty: 'MEDIUM',
    questionCount: 5,
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const loadData = async () => {
    try {
      const [q, c] = await Promise.all([
        api.get('/instructor/quizzes'),
        api.get('/courses'),
      ]);
      setQuizzes(q.data || []);
      setCourses(c.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        topic: form.topic,
        difficulty: form.difficulty,
        questionCount: Number(form.questionCount),
      };
      await api.post('/instructor/quizzes/generate', payload);
      setStatus('✅ Quiz generated successfully!');
      setForm({
        title: '',
        topic: '',
        description: '',
        difficulty: 'MEDIUM',
        questionCount: 5,
      });
      setShowForm(false);
      loadData();
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Failed to generate quiz';
      setStatus(`❌ ${backendMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this quiz? This action cannot be undone.')) {
      try {
        await api.delete(`/instructor/quizzes/${id}`);
        setStatus('✅ Quiz deleted');
        loadData();
      } catch (error) {
        const backendMessage =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          'Failed to delete quiz';
        setStatus(`❌ ${backendMessage}`);
      }
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'EASY':
        return 'success';
      case 'MEDIUM':
        return 'warning';
      case 'HARD':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <DashboardWrapper
      title="🎯 Quiz Management"
      subtitle="Create, edit, and manage quizzes for your courses"
    >
      {status && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            status.includes('✅')
              ? 'bg-green-500/20 text-green-400 border border-green-500/50'
              : 'bg-red-500/20 text-red-400 border border-red-500/50'
          }`}
        >
          {status}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard icon="📋" label="Total Quizzes" value={quizzes.length} className="animate-fade-in" />
        <StatCard
          icon="⭐"
          label="Easy Quizzes"
          value={quizzes.filter((q) => q.difficulty === 'EASY').length}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        />
        <StatCard
          icon="🔥"
          label="Hard Quizzes"
          value={quizzes.filter((q) => q.difficulty === 'HARD').length}
          className="animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        />
      </div>

      <div className="mb-8">
        {!showForm ? (
          <ProButton variant="primary" size="lg" onClick={() => setShowForm(true)}>
            ✨ Generate Quiz with AI
          </ProButton>
        ) : (
          <ProCard glow className="mb-6">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Generate New Quiz with AI</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {courses.length > 0 && (
                <select
                  className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  required
                >
                  <option value="">Select topic from courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.topic || c.title}>
                      {c.topic || c.title}
                    </option>
                  ))}
                </select>
              )}

              {courses.length === 0 && (
                <input
                  className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                  placeholder="Topic"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  required
                />
              )}

              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="Quiz Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />

              <textarea
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="Quiz Description"
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>

                <select
                  className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400"
                  value={form.questionCount}
                  onChange={(e) => setForm({ ...form, questionCount: Number(e.target.value) })}
                >
                  {[3, 5, 7, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>{n} questions</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <ProButton type="submit" variant="primary" disabled={loading}>
                  {loading ? '⏳ Generating...' : '✨ Generate Quiz'}
                </ProButton>
                <ProButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </ProButton>
              </div>
            </form>
          </ProCard>
        )}
      </div>

      <div className="space-y-4">
        {quizzes.map((quiz, idx) => (
          <ProCard
            key={quiz.id}
            glow
            style={{ animationDelay: `${idx * 0.05}s` }}
            className="animate-fade-in"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-slate-800">{quiz.title || 'Untitled Quiz'}</h3>
                  <Badge variant={getDifficultyColor(quiz.difficulty)}>{quiz.difficulty}</Badge>
                </div>
                <p className="text-slate-600 text-sm mb-3">{quiz.description || 'No description added.'}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-slate-500 text-xs">QUESTIONS</p>
                    <p className="text-lg font-bold text-blue-400">{quiz.questionCount ?? (Array.isArray(quiz.questions) ? quiz.questions.length : 0)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">ATTEMPTS</p>
                    <p className="text-lg font-bold text-purple-400">{quiz.attemptCount || 0}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">AVG SCORE</p>
                    <p className="text-lg font-bold text-green-400">
                      {(quiz.averageScore || 0).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">CREATED</p>
                    <p className="text-lg font-bold text-pink-400">
                      {quiz.createdAt ? new Date(quiz.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(quiz.id)}
                className="text-red-600 hover:text-red-700 text-sm font-bold ml-4 whitespace-nowrap"
              >
                Delete
              </button>
            </div>
          </ProCard>
        ))}

        {quizzes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No quizzes yet. Create your first quiz!</p>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
}
