import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, Badge, StatCard, ProgressBar } from '../components/ProComponents';

export default function StudentAnalyticsPage() {
  const [performance, setPerformance] = useState(null);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [perf, topics] = await Promise.all([
        api.get('/student/performance'),
        api.get('/student/performance/topics'),
      ]);
      setPerformance(perf.data || {});
      setTopicPerformance(topics.data || []);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <DashboardWrapper title="📊 Your Analytics" subtitle="Track your learning progress">
        <div className="text-center py-12">
          <p className="text-slate-400">Loading your analytics...</p>
        </div>
      </DashboardWrapper>
    );
  }

  return (
    <DashboardWrapper title="📊 Your Analytics" subtitle="Track your learning progress and identify areas for improvement">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon="📈"
          label="Overall Score"
          value={`${(performance?.averageScore || 0).toFixed(1)}%`}
          className="animate-fade-in"
        />
        <StatCard
          icon="🎯"
          label="Proficiency Level"
          value={performance?.proficiencyLevel || 'Beginner'}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        />
        <StatCard
          icon="📚"
          label="Quizzes Taken"
          value={performance?.quizzesTaken || 0}
          className="animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        />
        <StatCard
          icon="⭐"
          label="Best Score"
          value={`${(performance?.bestScore || 0).toFixed(1)}%`}
          className="animate-fade-in"
          style={{ animationDelay: '0.3s' }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ProCard glow className="animate-fade-in">
          <h3 className="text-xl font-bold text-white mb-6">Performance Trend</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-400">Current Average</p>
                <p className="text-white font-bold">{(performance?.averageScore || 0).toFixed(1)}%</p>
              </div>
              <ProgressBar value={performance?.averageScore || 0} max={100} />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-400">Recent 5 Attempts</p>
                <p className="text-white font-bold">{(performance?.recentAverage || 0).toFixed(1)}%</p>
              </div>
              <ProgressBar value={performance?.recentAverage || 0} max={100} />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-400">Best Possible Score</p>
                <p className="text-white font-bold">{(performance?.bestScore || 0).toFixed(1)}%</p>
              </div>
              <ProgressBar value={performance?.bestScore || 0} max={100} />
            </div>
          </div>
        </ProCard>

        <ProCard glow className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-xl font-bold text-white mb-6">Learning Insights</h3>
          <div className="space-y-3">
            <div className="p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
              <p className="text-blue-300 text-sm font-bold">Total Hours Learned</p>
              <p className="text-2xl font-bold text-blue-400 mt-1">{performance?.totalMinutes ? Math.round(performance.totalMinutes / 60) : 0}h</p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <p className="text-purple-300 text-sm font-bold">Consistency Score</p>
              <p className="text-2xl font-bold text-purple-400 mt-1">{(performance?.consistencyScore || 0).toFixed(0)}%</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg border border-green-500/30">
              <p className="text-green-300 text-sm font-bold">Improvement Rate</p>
              <p className="text-2xl font-bold text-green-400 mt-1">
                {performance?.improvementRate ? `+${(performance.improvementRate).toFixed(1)}%` : 'N/A'}
              </p>
            </div>
          </div>
        </ProCard>
      </div>

      <h3 className="text-2xl font-bold text-white mb-6">Topic-wise Performance</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {topicPerformance.map((topic, idx) => (
          <ProCard
            key={topic.id}
            glow
            style={{ animationDelay: `${idx * 0.05}s` }}
            className="animate-fade-in"
          >
            <div className="flex items-start justify-between mb-3">
              <h4 className="text-lg font-bold text-white">{topic.topicName}</h4>
              <Badge variant={topic.averageScore >= 80 ? 'success' : topic.averageScore >= 60 ? 'warning' : 'danger'}>
                {topic.averageScore >= 80 ? 'Strong' : topic.averageScore >= 60 ? 'Medium' : 'Weak'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-slate-500 text-xs">SCORE</p>
                <p className="text-2xl font-bold text-blue-400">{(topic.averageScore || 0).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">ATTEMPTS</p>
                <p className="text-2xl font-bold text-purple-400">{topic.attemptCount || 0}</p>
              </div>
            </div>
            <ProgressBar value={topic.averageScore || 0} max={100} />
          </ProCard>
        ))}
      </div>

      {topicPerformance.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">No performance data yet. Take some quizzes to see your analytics!</p>
        </div>
      )}

      <ProCard glow className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <h3 className="text-xl font-bold text-white mb-6">Personalized Recommendations</h3>
        <div className="space-y-3">
          <div className="p-4 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
            <p className="text-yellow-300 font-bold mb-1">⚠️ Focus Areas</p>
            <p className="text-yellow-100 text-sm">
              {performance?.weakTopics?.length > 0
                ? `You're struggling with: ${performance.weakTopics.join(', ')}. Try reviewing the materials and taking practice quizzes.`
                : 'No weak areas identified yet!'}
            </p>
          </div>
          <div className="p-4 bg-green-500/20 rounded-lg border border-green-500/30">
            <p className="text-green-300 font-bold mb-1">✨ Strong Areas</p>
            <p className="text-green-100 text-sm">
              {performance?.strongTopics?.length > 0
                ? `Great job with: ${performance.strongTopics.join(', ')}. Consider challenging yourself with harder quizzes.`
                : 'Keep taking quizzes to identify your strengths!'}
            </p>
          </div>
          <div className="p-4 bg-blue-500/20 rounded-lg border border-blue-500/30">
            <p className="text-blue-300 font-bold mb-1">🎯 Next Steps</p>
            <p className="text-blue-100 text-sm">
              Focus on improving your weakest topics. Consistent practice will boost your overall performance.
            </p>
          </div>
        </div>
      </ProCard>
    </DashboardWrapper>
  );
}
