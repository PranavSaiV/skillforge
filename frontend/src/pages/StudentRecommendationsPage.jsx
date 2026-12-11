import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge, StatCard } from '../components/ProComponents';

export default function StudentRecommendationsPage() {
  const [nextLesson, setNextLesson] = useState(null);
  const [weakTopics, setWeakTopics] = useState([]);
  const [strongTopics, setStrongTopics] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const [next, weak, strong, mat] = await Promise.all([
        api.get('/student/next-lesson').catch(() => ({ data: null })),
        api.get('/student/weak-topics').catch(() => ({ data: [] })),
        api.get('/student/strong-topics').catch(() => ({ data: [] })),
        api.get('/student/materials').catch(() => ({ data: [] })),
      ]);
      setNextLesson(next.data);
      setWeakTopics(weak.data || []);
      setStrongTopics(strong.data || []);
      setMaterials(mat.data || []);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  return (
    <DashboardWrapper
      title="🎯 Personalized Recommendations"
      subtitle="AI-powered learning path tailored to your progress"
    >
      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Generating recommendations...</p>
        </div>
      ) : (
        <>
          {nextLesson && (
            <div className="mb-8 relative overflow-hidden rounded-xl p-[1px] bg-gradient-to-r from-blue-500 to-purple-500">
              <div className="bg-slate-950 rounded-xl p-8 relative">
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />
                
                <div className="relative z-10">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                    ⭐ Your Next Recommended Lesson
                  </h2>
                  <p className="text-slate-400 mb-6">{nextLesson.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                      <p className="text-slate-500 text-sm">TOPIC</p>
                      <p className="text-lg font-bold text-blue-400">{nextLesson.topic}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-sm">DIFFICULTY</p>
                      <p className="text-lg font-bold text-purple-400">{nextLesson.difficulty || 'MEDIUM'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-sm">ESTIMATED TIME</p>
                      <p className="text-lg font-bold text-pink-400">{nextLesson.estimatedMinutes || 30} min</p>
                    </div>
                  </div>

                  <ProButton variant="primary" size="lg">
                    🚀 Start Learning
                  </ProButton>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">⚠️ Topics Needing Attention</h3>
              <div className="space-y-3">
                {weakTopics.map((topic, idx) => (
                  <ProCard
                    key={topic.id}
                    glow
                    style={{ animationDelay: `${idx * 0.05}s` }}
                    className="animate-fade-in"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-lg font-bold text-white">{topic.topicName}</h4>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="danger">Score: {(topic.averageScore || 0).toFixed(1)}%</Badge>
                          <Badge variant="warning">{topic.attemptCount} attempts</Badge>
                        </div>
                      </div>
                      <ProButton variant="secondary" size="sm">
                        📚 Practice
                      </ProButton>
                    </div>
                  </ProCard>
                ))}
                {weakTopics.length === 0 && (
                  <ProCard glow>
                    <p className="text-slate-400">No weak topics! Keep up the great work! 🎉</p>
                  </ProCard>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white mb-4">⭐ Your Strengths</h3>
              <div className="space-y-3">
                {strongTopics.map((topic, idx) => (
                  <ProCard
                    key={topic.id}
                    glow
                    style={{ animationDelay: `${idx * 0.05}s` }}
                    className="animate-fade-in"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-lg font-bold text-white">{topic.topicName}</h4>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="success">Score: {(topic.averageScore || 0).toFixed(1)}%</Badge>
                          <Badge variant="success">{topic.attemptCount} attempts</Badge>
                        </div>
                      </div>
                      <ProButton variant="success" size="sm">
                        🏆 Challenge Me
                      </ProButton>
                    </div>
                  </ProCard>
                ))}
                {strongTopics.length === 0 && (
                  <ProCard glow>
                    <p className="text-slate-400">Take more quizzes to discover your strengths!</p>
                  </ProCard>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-white mb-4">📚 Recommended Learning Materials</h3>
            <div className="space-y-3">
              {materials.slice(0, 5).map((material, idx) => (
                <ProCard
                  key={material.id}
                  glow
                  style={{ animationDelay: `${idx * 0.05}s` }}
                  className="animate-fade-in"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-white">{material.title}</h4>
                      <p className="text-slate-400 text-sm mt-1">{material.subject}</p>
                      <p className="text-slate-500 text-sm mt-2">{material.description}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {material.youtubeUrl && (
                        <a
                          href={material.youtubeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 text-sm font-bold"
                        >
                          🎥 Watch
                        </a>
                      )}
                      {material.pdfUrl && (
                        <a
                          href={material.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 text-sm font-bold"
                        >
                          📖 Read
                        </a>
                      )}
                    </div>
                  </div>
                </ProCard>
              ))}
              {materials.length === 0 && (
                <ProCard glow>
                  <p className="text-slate-400">No learning materials available yet.</p>
                </ProCard>
              )}
            </div>
          </div>

          <ProCard glow className="mt-8 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-4">💡 Learning Tips</h3>
            <ul className="space-y-3 text-slate-300">
              <li className="flex gap-3">
                <span className="text-blue-400">✓</span>
                <span>Focus on your weak topics first. Consistent practice will improve your scores significantly.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-400">✓</span>
                <span>Review the learning materials before taking quizzes to reinforce your understanding.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-purple-400">✓</span>
                <span>Challenge yourself with harder quizzes once you've mastered the fundamentals.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-pink-400">✓</span>
                <span>Take quizzes regularly to build consistency and improve your retention.</span>
              </li>
            </ul>
          </ProCard>
        </>
      )}
    </DashboardWrapper>
  );
}
