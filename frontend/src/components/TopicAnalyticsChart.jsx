import { useEffect, useState } from 'react';
import api from '../services/api';

export function TopicAnalyticsChart() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/instructor/analytics/topics');
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to load topic analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading topic analytics...</div>;
  if (!analytics) return null;

  return (
    <div className="space-y-6">
      <div className="card p-6 animate-rise">
        <h2 className="font-heading text-2xl font-bold mb-6">📊 Topic Analytics Overview</h2>
        
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <MetricBox label="Topics Tracked" value={analytics.topicsTracked} />
          <MetricBox 
            label="Weakest Topic Avg" 
            value={analytics.weakestTopics && analytics.weakestTopics.length > 0 
              ? `${analytics.weakestTopics[0].averageScorePercent.toFixed(1)}%` 
              : 'N/A'} 
          />
          <MetricBox 
            label="Strongest Topic Avg" 
            value={analytics.strongestTopics && analytics.strongestTopics.length > 0 
              ? `${analytics.strongestTopics[0].averageScorePercent.toFixed(1)}%` 
              : 'N/A'} 
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Weakest Topics */}
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h3 className="font-semibold text-red-900 mb-4">🔴 Weakest Topics (Bottom 5)</h3>
            <div className="space-y-3">
              {analytics.weakestTopics && analytics.weakestTopics.length > 0 ? (
                analytics.weakestTopics.map((topic, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-3 border border-red-100">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-medium text-slate-800">{topic.topic}</p>
                      <span className="text-sm font-bold text-red-700">{topic.averageScorePercent.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-red-200 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full" 
                        style={{ width: `${topic.averageScorePercent}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-2">
                      {topic.attempts} attempts • {topic.lowScoreAttempts} below 60% • {topic.uniqueStudents} students
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-600">No data available</p>
              )}
            </div>
          </div>

          {/* Strongest Topics */}
          <div className="rounded-xl border border-green-200 bg-green-50 p-6">
            <h3 className="font-semibold text-green-900 mb-4">🟢 Strongest Topics (Top 5)</h3>
            <div className="space-y-3">
              {analytics.strongestTopics && analytics.strongestTopics.length > 0 ? (
                analytics.strongestTopics.map((topic, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-3 border border-green-100">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-medium text-slate-800">{topic.topic}</p>
                      <span className="text-sm font-bold text-green-700">{topic.averageScorePercent.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${Math.min(topic.averageScorePercent, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-2">
                      {topic.attempts} attempts • {topic.uniqueStudents} students
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-600">No data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Difficulty Distribution */}
      <div className="card p-6 animate-rise [animation-delay:100ms]">
        <h3 className="font-semibold text-slate-800 mb-4">📈 Quiz Difficulty Distribution</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {analytics.difficultyDistribution && Object.entries(analytics.difficultyDistribution).map(([difficulty, count]) => {
            const colors = {
              'EASY': 'bg-green-100 text-green-800 border-green-300',
              'MEDIUM': 'bg-yellow-100 text-yellow-800 border-yellow-300',
              'HARD': 'bg-red-100 text-red-800 border-red-300'
            };
            const totalAttempts = Object.values(analytics.difficultyDistribution).reduce((a, b) => a + b, 0);
            const percentage = totalAttempts > 0 ? ((count / totalAttempts) * 100).toFixed(1) : 0;
            
            return (
              <div 
                key={difficulty} 
                className={`rounded-lg border-2 p-4 text-center ${colors[difficulty]}`}
              >
                <p className="font-semibold text-lg">{difficulty}</p>
                <p className="text-3xl font-bold my-2">{count}</p>
                <p className="text-sm">{percentage}% of total</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* All Topics Heatmap */}
      <div className="card p-6 animate-rise [animation-delay:140ms]">
        <h3 className="font-semibold text-slate-800 mb-4">🗺️ All Topics Performance Heatmap</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
          {analytics.topicAnalytics && analytics.topicAnalytics.length > 0 ? (
            analytics.topicAnalytics.map((topic, idx) => {
              const getHeatColor = (score) => {
                if (score >= 85) return 'bg-emerald-200 text-emerald-900';
                if (score >= 70) return 'bg-green-200 text-green-900';
                if (score >= 55) return 'bg-yellow-200 text-yellow-900';
                if (score >= 40) return 'bg-orange-200 text-orange-900';
                return 'bg-red-200 text-red-900';
              };
              
              return (
                <div key={idx} className={`rounded-lg p-3 ${getHeatColor(topic.averageScorePercent)}`}>
                  <p className="font-semibold text-sm">{topic.topic}</p>
                  <p className="text-2xl font-bold my-1">{topic.averageScorePercent.toFixed(1)}%</p>
                  <p className="text-xs opacity-75">{topic.attempts} attempts</p>
                </div>
              );
            })
          ) : (
            <p className="text-slate-600 col-span-full">No topics data available</p>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
}
