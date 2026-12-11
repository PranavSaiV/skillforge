import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge, StatCard, ProgressBar } from '../components/ProComponents';

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('available');
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [takingQuiz, setTakingQuiz] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [q, a] = await Promise.all([
        api.get('/student/quizzes'),
        api.get('/student/attempts'),
      ]);
      setQuizzes(q.data || []);
      setAttempts(a.data || []);
    } catch (error) {
      console.error('Error loading quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getAttempts = (quizId) => {
    return attempts.filter((a) => a.quizId === quizId);
  };

  const getFilteredQuizzes = () => {
    const quizzesWithAttempts = quizzes.map((q) => ({
      ...q,
      userAttempts: getAttempts(q.id),
    }));

    if (filter === 'attempted') {
      return quizzesWithAttempts.filter((q) => q.userAttempts.length > 0);
    }
    if (filter === 'notAttempted') {
      return quizzesWithAttempts.filter((q) => q.userAttempts.length === 0);
    }
    return quizzesWithAttempts;
  };

  const handleStartQuiz = async (quiz) => {
    setSelectedQuiz(quiz);
    setTakingQuiz(true);
  };

  const handleSubmitAttempt = async (score) => {
    try {
      await api.post('/quizzes/attempts', {
        quizId: selectedQuiz.id,
        score: score,
        answers: { /* would be actual quiz response data */ },
      });
      setTakingQuiz(false);
      setSelectedQuiz(null);
      loadData();
    } catch (error) {
      console.error('Error submitting attempt:', error);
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

  const filteredQuizzes = getFilteredQuizzes();

  return (
    <DashboardWrapper
      title="🎯 Available Quizzes"
      subtitle="Take quizzes to assess your knowledge and improve your skills"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard icon="📋" label="Total Quizzes" value={quizzes.length} className="animate-fade-in" />
        <StatCard
          icon="✅"
          label="Attempted"
          value={attempts.length}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        />
        <StatCard
          icon="⏳"
          label="Pending"
          value={quizzes.length - new Set(attempts.map((a) => a.quizId)).size}
          className="animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        />
      </div>

      <div className="mb-6 flex gap-3 flex-wrap">
        {[
          { label: 'All Quizzes', value: 'available' },
          { label: 'Attempted', value: 'attempted' },
          { label: 'Not Attempted', value: 'notAttempted' },
        ].map((btn) => (
          <button
            key={btn.value}
            onClick={() => setFilter(btn.value)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              filter === btn.value
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                : 'bg-slate-700/30 text-slate-300 hover:bg-slate-600/30'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Loading quizzes...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuizzes.map((quiz, idx) => {
            const quizAttempts = quiz.userAttempts || [];
            const bestScore = quizAttempts.length > 0 
              ? Math.max(...quizAttempts.map((a) => a.score || 0))
              : null;
            const avgScore = quizAttempts.length > 0
              ? (quizAttempts.reduce((sum, a) => sum + (a.score || 0), 0) / quizAttempts.length).toFixed(1)
              : null;

            return (
              <ProCard
                key={quiz.id}
                glow
                style={{ animationDelay: `${idx * 0.05}s` }}
                className="animate-fade-in"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white">{quiz.title}</h3>
                      <Badge variant={getDifficultyColor(quiz.difficulty)}>{quiz.difficulty}</Badge>
                      {quizAttempts.length > 0 && <Badge variant="success">✓ Attempted</Badge>}
                    </div>
                    <p className="text-slate-400 text-sm mb-4">{quiz.description}</p>

                    {quizAttempts.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-slate-500 text-xs">ATTEMPTS</p>
                          <p className="text-lg font-bold text-blue-400">{quizAttempts.length}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">BEST SCORE</p>
                          <p className="text-lg font-bold text-green-400">{bestScore?.toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">AVG SCORE</p>
                          <p className="text-lg font-bold text-purple-400">{avgScore}%</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">RANK</p>
                          <p className="text-lg font-bold text-pink-400">--</p>
                        </div>
                      </div>
                    ) : (
                      <div className="mb-4 p-3 bg-slate-700/20 rounded-lg">
                        <p className="text-slate-400 text-sm">Not attempted yet. Give it a try!</p>
                      </div>
                    )}

                    {quizAttempts.length > 0 && (
                      <div className="mb-4">
                        <p className="text-slate-500 text-xs mb-2">PERFORMANCE</p>
                        <ProgressBar
                          value={Number(avgScore) || 0}
                          max={100}
                        />
                      </div>
                    )}
                  </div>

                  <ProButton
                    variant="primary"
                    className="ml-4"
                    onClick={() => handleStartQuiz(quiz)}
                  >
                    📝 Take Quiz
                  </ProButton>
                </div>
              </ProCard>
            );
          })}

          {filteredQuizzes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">
                {filter === 'attempted' ? 'No attempted quizzes yet' : 'No quizzes available'}
              </p>
            </div>
          )}
        </div>
      )}

      {takingQuiz && selectedQuiz && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <ProCard glow className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">{selectedQuiz.title}</h2>
              <button
                onClick={() => {
                  setTakingQuiz(false);
                  setSelectedQuiz(null);
                }}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-700/30 rounded-lg p-6 mb-6 text-center">
              <p className="text-slate-400 text-sm mb-2">QUIZ INTERFACE</p>
              <p className="text-white text-lg mb-4">
                Full quiz timer and question interface would load here
              </p>
              <div className="space-y-2">
                <ProButton
                  variant="primary"
                  className="w-full"
                  onClick={() => handleSubmitAttempt(85)}
                >
                  Submit Quiz (Demo Score: 85%)
                </ProButton>
                <ProButton
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setTakingQuiz(false);
                    setSelectedQuiz(null);
                  }}
                >
                  Cancel
                </ProButton>
              </div>
            </div>
          </ProCard>
        </div>
      )}
    </DashboardWrapper>
  );
}
