import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, Badge, StatCard, ProgressBar } from '../components/ProComponents';

export default function InstructorAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [studentProgress, setStudentProgress] = useState([]);
  const [topicAnalytics, setTopicAnalytics] = useState([]);
  const [loading, setLoading] = useState(false);

  const toNumber = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  };

  const safePercent = (part, total) => {
    const p = toNumber(part, 0);
    const t = toNumber(total, 0);
    if (t <= 0) return 0;
    return (p * 100) / t;
  };

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [analyticsRes, progressRes, topicsRes] = await Promise.all([
        api.get('/instructor/analytics').catch(() => ({ data: {} })),
        api.get('/instructor/students/progress').catch(() => ({ data: [] })),
        api.get('/instructor/analytics/topics').catch(() => ({ data: [] })),
      ]);

      const analyticsData = analyticsRes?.data || {};
      const progressData = Array.isArray(progressRes?.data) ? progressRes.data : [];

      let topicData = [];
      if (Array.isArray(topicsRes?.data)) {
        topicData = topicsRes.data;
      } else if (Array.isArray(topicsRes?.data?.topicAnalytics)) {
        topicData = topicsRes.data.topicAnalytics;
      } else if (Array.isArray(topicsRes?.data?.topics)) {
        topicData = topicsRes.data.topics;
      }

      setAnalytics(analyticsData);
      setStudentProgress(progressData);
      setTopicAnalytics(topicData);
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
      <DashboardWrapper title="📊 Class Analytics" subtitle="Overview of student performance and metrics">
        <div className="text-center py-12">
          <p className="text-slate-400">Loading analytics...</p>
        </div>
      </DashboardWrapper>
    );
  }

  const classAverage = toNumber(analytics?.classAverage, 0);
  const totalStudents = toNumber(analytics?.totalStudents, 0);
  const totalQuizzes = toNumber(analytics?.totalQuizzes, 0);
  const avgAttempts = toNumber(analytics?.avgAttemptsPerStudent, 0);

  return (
    <DashboardWrapper
      title="📊 Class Analytics"
      subtitle="Comprehensive overview of student performance and learning metrics"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon="👥"
          label="Total Students"
          value={totalStudents}
          className="animate-fade-in"
        />
        <StatCard
          icon="📋"
          label="Total Quizzes"
          value={totalQuizzes}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        />
        <StatCard
          icon="📈"
          label="Class Average"
          value={`${classAverage.toFixed(1)}%`}
          className="animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        />
        <StatCard
          icon="🎯"
          label="Avg Attempts"
          value={avgAttempts.toFixed(1)}
          className="animate-fade-in"
          style={{ animationDelay: '0.3s' }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ProCard glow className="animate-fade-in">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Class Performance Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-600 text-sm">High Performers (80%+)</p>
                <p className="text-slate-800 font-bold">{analytics?.highPerformers || 0} students</p>
              </div>
              <ProgressBar 
                value={safePercent(analytics?.highPerformers, totalStudents)} 
                max={100}
              />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-600 text-sm">Average Performers (60-80%)</p>
                <p className="text-slate-800 font-bold">{analytics?.avgPerformers || 0} students</p>
              </div>
              <ProgressBar 
                value={safePercent(analytics?.avgPerformers, totalStudents)} 
                max={100}
              />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <p className="text-slate-600 text-sm">Needs Support (&lt;60%)</p>
                <p className="text-slate-800 font-bold">{analytics?.needsSupport || 0} students</p>
              </div>
              <ProgressBar 
                value={safePercent(analytics?.needsSupport, totalStudents)} 
                max={100}
              />
            </div>
          </div>
        </ProCard>

        <ProCard glow className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-xl font-bold text-slate-800 mb-6">Class Insights</h3>
          <div className="space-y-3">
            <div className="p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
              <p className="text-blue-300 text-sm font-bold">Participation Rate</p>
              <p className="text-2xl font-bold text-blue-400 mt-1">
                {analytics?.participationRate ? `${analytics.participationRate.toFixed(1)}%` : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg border border-green-500/30">
              <p className="text-green-300 text-sm font-bold">Improvement Trend</p>
              <p className="text-2xl font-bold text-green-400 mt-1">
                {analytics?.improvementTrend ? `+${analytics.improvementTrend.toFixed(1)}%` : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <p className="text-purple-300 text-sm font-bold">Completion Rate</p>
              <p className="text-2xl font-bold text-purple-400 mt-1">
                {analytics?.completionRate ? `${analytics.completionRate.toFixed(1)}%` : 'N/A'}
              </p>
            </div>
          </div>
        </ProCard>
      </div>

      <h3 className="text-2xl font-bold text-slate-800 mb-6">📊 Topic-wise Analytics</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {topicAnalytics.map((topic, idx) => (
          <ProCard
            key={topic.id || `${topic.topicName || topic.topic || 'topic'}-${idx}`}
            glow
            style={{ animationDelay: `${idx * 0.05}s` }}
            className="animate-fade-in"
          >
            <div className="flex items-start justify-between mb-3">
              <h4 className="text-lg font-bold text-slate-800">{topic.topicName || topic.topic || 'Untitled Topic'}</h4>
              <Badge variant={toNumber(topic.classAverage ?? topic.averageScorePercent, 0) >= 75 ? 'success' : toNumber(topic.classAverage ?? topic.averageScorePercent, 0) >= 60 ? 'warning' : 'danger'}>
                {toNumber(topic.classAverage ?? topic.averageScorePercent, 0) >= 75 ? '📈 Strong' : toNumber(topic.classAverage ?? topic.averageScorePercent, 0) >= 60 ? '⚖️ Balanced' : '📉 Weak'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-slate-500 text-xs">CLASS AVG</p>
                <p className="text-2xl font-bold text-blue-400">{toNumber(topic.classAverage ?? topic.averageScorePercent, 0).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">ATTEMPTS</p>
                <p className="text-2xl font-bold text-purple-400">{toNumber(topic.totalAttempts ?? topic.attempts, 0)}</p>
              </div>
            </div>
            <ProgressBar value={toNumber(topic.classAverage ?? topic.averageScorePercent, 0)} max={100} />
            <p className="text-slate-500 text-xs mt-2">
              {toNumber(topic.studentsAttempted ?? topic.uniqueStudents, 0)} of {totalStudents} students attempted
            </p>
          </ProCard>
        ))}
      </div>

      <h3 className="text-2xl font-bold text-slate-800 mb-6">👥 Student Performance Summary</h3>
      <div className="space-y-3">
        {studentProgress.slice(0, 10).map((student, idx) => (
          <ProCard
            key={student.id || student.studentId || `${student.email || 'student'}-${idx}`}
            glow
            style={{ animationDelay: `${idx * 0.05}s` }}
            className="animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="text-lg font-bold text-slate-800">{student.name || student.studentName || student.email || student.studentEmail || 'Student'}</h4>
                  {toNumber(student.averageScore ?? student.overallAverageScore, 0) >= 80 && <Badge variant="success">⭐ Excellent</Badge>}
                  {toNumber(student.averageScore ?? student.overallAverageScore, 0) >= 60 && toNumber(student.averageScore ?? student.overallAverageScore, 0) < 80 && <Badge variant="warning">🟡 Good</Badge>}
                  {toNumber(student.averageScore ?? student.overallAverageScore, 0) < 60 && <Badge variant="danger">⚠️ Needs Help</Badge>}
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-slate-500 text-xs">SCORE</p>
                    <p className="text-lg font-bold text-blue-400">{toNumber(student.averageScore ?? student.overallAverageScore, 0).toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">QUIZZES</p>
                    <p className="text-lg font-bold text-purple-400">{toNumber(student.quizzesTaken ?? student.totalQuizzesAttempted, 0)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">PROGRESS</p>
                    <p className="text-lg font-bold text-green-400">{toNumber(student.progressPercentage, 0).toFixed(0)}%</p>
                  </div>
                </div>
              </div>
              <div className="w-24">
                <ProgressBar 
                  value={toNumber(student.averageScore ?? student.overallAverageScore, 0)} 
                  max={100}
                />
              </div>
            </div>
          </ProCard>
        ))}
      </div>

      <ProCard glow className="mt-8 animate-fade-in">
        <h3 className="text-xl font-bold text-slate-800 mb-4">📈 Recommendations</h3>
        <ul className="space-y-3 text-slate-700">
          <li className="flex gap-3">
            <span className="text-blue-400">🎯</span>
            <span>
              {analytics?.needsSupport > 0
                ? `${analytics.needsSupport} students need additional support. Consider scheduling one-on-one sessions.`
                : 'Great job! Your class is performing well overall.'}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-green-400">📚</span>
            <span>
              Focus on topics with low average scores to improve overall class performance.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-purple-400">🏆</span>
            <span>
              Consider creating peer learning groups where high performers help struggling students.
            </span>
          </li>
        </ul>
      </ProCard>
    </DashboardWrapper>
  );
}
