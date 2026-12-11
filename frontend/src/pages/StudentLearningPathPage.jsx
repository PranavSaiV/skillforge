import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge, StatCard, ProgressBar } from '../components/ProComponents';

export default function StudentLearningPathPage() {
  const [learningPath, setLearningPath] = useState([]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const loadPath = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/learning-path');
      const path = res.data || [];
      setLearningPath(path);
      
      // Calculate overall progress
      if (path.length > 0) {
        const completedTopics = path.filter((t) => t.status === 'COMPLETED').length;
        setOverallProgress((completedTopics / path.length) * 100);
      }
    } catch (error) {
      console.error('Error loading learning path:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPath();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'success';
      case 'IN_PROGRESS':
        return 'warning';
      case 'NOT_STARTED':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLETED':
        return '✅';
      case 'IN_PROGRESS':
        return '📚';
      case 'NOT_STARTED':
        return '🔒';
      default:
        return '❓';
    }
  };

  return (
    <DashboardWrapper
      title="🗺️ Your Learning Path"
      subtitle="Structured AI-generated learning roadmap tailored to your goals"
    >
      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Generating your personalized learning path...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon="🎯"
              label="Total Topics"
              value={learningPath.length}
              className="animate-fade-in"
            />
            <StatCard
              icon="✅"
              label="Completed"
              value={learningPath.filter((t) => t.status === 'COMPLETED').length}
              className="animate-fade-in"
              style={{ animationDelay: '0.1s' }}
            />
            <StatCard
              icon="📚"
              label="In Progress"
              value={learningPath.filter((t) => t.status === 'IN_PROGRESS').length}
              className="animate-fade-in"
              style={{ animationDelay: '0.2s' }}
            />
            <StatCard
              icon="🚀"
              label="Overall Progress"
              value={`${overallProgress.toFixed(0)}%`}
              className="animate-fade-in"
              style={{ animationDelay: '0.3s' }}
            />
          </div>

          <ProCard glow className="mb-8">
            <h3 className="text-lg font-bold text-white mb-4">📊 Overall Progress</h3>
            <ProgressBar value={overallProgress} max={100} animated />
            <p className="text-slate-400 text-sm mt-3">
              You're {overallProgress.toFixed(0)}% through your personalized learning journey!
            </p>
          </ProCard>

          <h3 className="text-2xl font-bold text-white mb-6">Learning Sequence</h3>
          <div className="space-y-4 relative">
            {/* Timeline connector */}
            <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500 hidden md:block" />

            {learningPath.map((topic, idx) => (
              <div
                key={topic.id}
                style={{ animationDelay: `${idx * 0.05}s` }}
                className="animate-fade-in"
              >
                <ProCard
                  glow={topic.status === 'IN_PROGRESS'}
                  className={`cursor-pointer transition-all ${
                    expandedId === topic.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setExpandedId(expandedId === topic.id ? null : topic.id)}
                >
                  <div className="flex items-start gap-4">
                    {/* Timeline dot */}
                    <div className="hidden md:flex">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-4 border-slate-950 -ml-14 mt-1 ${
                          topic.status === 'COMPLETED'
                            ? 'bg-green-500 text-white'
                            : topic.status === 'IN_PROGRESS'
                            ? 'bg-blue-500 text-white animate-glow-pulse'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-bold text-white">{topic.topicName}</h4>
                        <Badge variant={getStatusColor(topic.status)}>
                          {getStatusIcon(topic.status)} {topic.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-slate-400 text-sm mb-3">{topic.description}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                        <div>
                          <p className="text-slate-500 text-xs">DIFFICULTY</p>
                          <p className="text-sm font-bold text-blue-400">{topic.difficulty}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">ESTIMATED TIME</p>
                          <p className="text-sm font-bold text-purple-400">{topic.estimatedHours || 2}h</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">CURRENT SCORE</p>
                          <p className="text-sm font-bold text-green-400">{(topic.currentScore || 0).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">TARGET SCORE</p>
                          <p className="text-sm font-bold text-pink-400">80%</p>
                        </div>
                      </div>

                      {topic.status !== 'COMPLETED' && (
                        <ProgressBar
                          value={topic.currentScore || 0}
                          max={100}
                        />
                      )}

                      {expandedId === topic.id && (
                        <div className="mt-4 pt-4 border-t border-slate-700 space-y-3">
                          <div>
                            <h5 className="text-sm font-bold text-white mb-2">📚 Learning Resources</h5>
                            <div className="flex flex-wrap gap-2">
                              {topic.resources?.map((resource, i) => (
                                <a
                                  key={i}
                                  href={resource.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded text-xs hover:bg-blue-500/30"
                                >
                                  {resource.title}
                                </a>
                              ))}
                            </div>
                          </div>

                          {topic.status === 'IN_PROGRESS' && (
                            <ProButton variant="primary" className="w-full mt-3">
                              📝 Continue Learning
                            </ProButton>
                          )}

                          {topic.status === 'NOT_STARTED' && (
                            <ProButton variant="secondary" className="w-full mt-3">
                              🚀 Start Topic
                            </ProButton>
                          )}

                          {topic.status === 'COMPLETED' && (
                            <div className="flex gap-2 mt-3">
                              <ProButton variant="success" className="flex-1">
                                ⭐ Review
                              </ProButton>
                              <ProButton variant="secondary" className="flex-1">
                                🏆 Challenge Quiz
                              </ProButton>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </ProCard>
              </div>
            ))}
          </div>

          {learningPath.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400 mb-4">No learning path generated yet.</p>
              <p className="text-slate-500 text-sm">Take a few quizzes to get a personalized learning path recommendations.</p>
            </div>
          )}

          <ProCard glow className="mt-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-4">💡 How This Path Works</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <span className="text-blue-400 text-xl">①</span>
                <div>
                  <p className="text-white font-bold">Adaptive Sequencing</p>
                  <p className="text-slate-400 text-sm">Topics are ordered based on difficulty and dependencies.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-purple-400 text-xl">②</span>
                <div>
                  <p className="text-white font-bold">Performance-Based Pacing</p>
                  <p className="text-slate-400 text-sm">Questions adapt based on your current performance level.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-pink-400 text-xl">③</span>
                <div>
                  <p className="text-white font-bold">Continuous Optimization</p>
                  <p className="text-slate-400 text-sm">The path updates as you progress to match your growth.</p>
                </div>
              </div>
            </div>
          </ProCard>
        </>
      )}
    </DashboardWrapper>
  );
}
