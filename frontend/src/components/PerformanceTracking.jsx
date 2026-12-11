import { useEffect, useState } from 'react';
import api from '../services/api';

export function PerformanceTracker() {
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const { data } = await api.get('/student/performance');
        setPerformance(data);
      } catch (error) {
        console.error('Failed to load performance', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPerformance();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading performance...</div>;
  if (!performance) return null;

  const getLevelColor = (level) => {
    const colors = {
      'BEGINNER': 'bg-red-100 text-red-800',
      'FOUNDATIONAL': 'bg-orange-100 text-orange-800',
      'INTERMEDIATE': 'bg-yellow-100 text-yellow-800',
      'ADVANCED': 'bg-green-100 text-green-800'
    };
    return colors[level] || 'bg-slate-100 text-slate-800';
  };

  const getTrendText = (trend) => {
    if (trend > 5) return '📈 Strong improvement';
    if (trend > 0) return '📊 Improving';
    if (trend === 0) return '➡️ Stable';
    return '📉 Needs focus';
  };

  return (
    <div className="card p-6 animate-rise">
      <h2 className="font-heading text-2xl font-bold mb-6">Performance Overview</h2>
      
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Total Quizzes Attempted</p>
          <p className="text-3xl font-bold text-slate-800">{performance.totalAttemptsCount}</p>
        </div>
        
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Average Score</p>
          <p className="text-3xl font-bold text-slate-800">
            {performance.averageScorePercent.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Current Level</p>
          <span className={`inline-block px-3 py-1 rounded-lg text-sm font-semibold ${getLevelColor(performance.currentLevel)}`}>
            {performance.currentLevel}
          </span>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Progress Trend</p>
          <p className="text-lg font-semibold text-slate-800">{getTrendText(performance.progressTrend)}</p>
          <p className="text-sm text-slate-600">{performance.progressTrend > 0 ? '+' : ''}{performance.progressTrend.toFixed(1)}%</p>
        </div>
      </div>

      {performance.lastAttemptedQuizId && (
        <div className="rounded-xl border border-slate-200 p-4 bg-sky-50">
          <p className="text-sm text-slate-600">Last Quiz Attempted</p>
          <p className="font-semibold text-slate-800">{performance.lastAttemptedQuizTitle}</p>
        </div>
      )}
    </div>
  );
}

export function TopicPerformance() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const { data } = await api.get('/student/performance/topics');
        setTopics(data);
      } catch (error) {
        console.error('Failed to load topic performance', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading topics...</div>;
  if (topics.length === 0) return null;

  const getProficiencyColor = (level) => {
    const colors = {
      'EXPERT': 'bg-green-100 text-green-800',
      'PROFICIENT': 'bg-blue-100 text-blue-800',
      'DEVELOPING': 'bg-yellow-100 text-yellow-800',
      'BEGINNER': 'bg-red-100 text-red-800'
    };
    return colors[level] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div className="card p-6 animate-rise [animation-delay:100ms]">
      <h2 className="font-heading text-2xl font-bold mb-4">Topic-wise Performance</h2>
      
      <div className="space-y-3">
        {topics.map((topic) => (
          <div key={topic.topicId} className="rounded-xl border border-slate-200 p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-slate-800">{topic.topicName}</p>
                <p className="text-sm text-slate-600">{topic.quizzesAttempted} quizzes attempted</p>
              </div>
              <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getProficiencyColor(topic.proficiencyLevel)}`}>
                {topic.proficiencyLevel}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex-1 mr-3">
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-accent h-2 rounded-full transition-all"
                    style={{ width: `${topic.averageScore}%` }}
                  />
                </div>
              </div>
              <p className="font-semibold text-slate-800">{topic.averageScore.toFixed(1)}%</p>
            </div>
            
            <p className="text-xs text-slate-600 mt-2">
              {topic.correctAnswers} of {topic.totalQuestions} questions correct
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NextLessonRecommendation() {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        const { data } = await api.get('/student/next-lesson');
        setRecommendation(data);
      } catch (error) {
        console.error('Failed to load recommendation', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendation();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Finding next lesson...</div>;
  if (!recommendation) return null;

  return (
    <div className="card p-6 animate-rise [animation-delay:140ms] bg-gradient-to-r from-blue-50 to-cyan-50">
      <h2 className="font-heading text-2xl font-bold mb-4">🎯 Recommended Next Lesson</h2>
      
      <div className="rounded-xl border-2 border-sky-300 bg-white p-5 mb-4">
        <p className="text-xs uppercase tracking-wide text-sky-700 font-semibold mb-1">Next Challenge</p>
        <h3 className="text-xl font-bold text-slate-800 mb-2">{recommendation.recommendedQuizTitle}</h3>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="badge badge-primary">{recommendation.recommendedTopic}</span>
          <span className={`badge ${recommendation.difficulty === 'HARD' ? 'badge-error' : recommendation.difficulty === 'MEDIUM' ? 'badge-warning' : 'badge-success'}`}>
            {recommendation.difficulty}
          </span>
          <span className="badge badge-info">~{recommendation.estimatedDurationMinutes} min</span>
        </div>

        <p className="text-slate-700 font-medium mb-3">{recommendation.reason}</p>

        <div className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3">
          <p className="font-semibold text-slate-800 mb-1">Learning Path:</p>
          <p>{recommendation.learningPath}</p>
        </div>
      </div>

      <button
        onClick={() => setRevealed(!revealed)}
        className="w-full rounded-xl bg-sky-600 text-white px-5 py-3 font-semibold hover:bg-sky-700 transition"
      >
        {revealed ? '✓ Ready to Take Quiz' : 'View Full Details'}
      </button>

      {revealed && (
        <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200">
          <p className="text-sm text-green-800">
            This quiz is personalized based on your performance. Focus on understanding the concepts. Good luck! 🚀
          </p>
        </div>
      )}
    </div>
  );
}

export function LearningPath() {
  const [path, setPath] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPath = async () => {
      try {
        const { data } = await api.get('/student/learning-path');
        setPath(data);
      } catch (error) {
        console.error('Failed to load learning path', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPath();
  }, []);

  if (loading) return null;
  if (path.length === 0) return null;

  return (
    <div className="card p-6 animate-rise [animation-delay:180ms]">
      <h2 className="font-heading text-2xl font-bold mb-4">📚 Your Learning Path</h2>
      
      <div className="space-y-3">
        {path.map((item, index) => (
          <div key={index} className="flex gap-3 items-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center font-bold text-sky-700">
              {index + 1}
            </div>
            <p className="flex-1 text-slate-700 pt-1">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
