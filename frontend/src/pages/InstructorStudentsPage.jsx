import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, Badge, StatCard } from '../components/ProComponents';

export default function InstructorStudentsPage() {
  const [students, setStudents] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [atRiskStudents, setAtRiskStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadStudents = async () => {
    setLoading(true);
    try {
      const [all, top, risk] = await Promise.all([
        api.get('/instructor/students/progress'),
        api.get('/instructor/students/top-performers'),
        api.get('/instructor/students/needing-attention'),
      ]);
      setStudents(all.data || []);
      setTopPerformers(top.data || []);
      setAtRiskStudents(risk.data || []);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const getFilteredStudents = () => {
    if (filter === 'top') return topPerformers;
    if (filter === 'atRisk') return atRiskStudents;
    return students;
  };

  const filteredStudents = getFilteredStudents();

  const getPerformanceColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <DashboardWrapper
      title="👥 Student Management"
      subtitle="View student progress, performance, and identify those needing attention"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon="📚"
          label="Total Students"
          value={students.length}
          className="animate-fade-in"
        />
        <StatCard
          icon="⭐"
          label="Top Performers"
          value={topPerformers.length}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        />
        <StatCard
          icon="⚠️"
          label="Needing Attention"
          value={atRiskStudents.length}
          className="animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        />
      </div>

      <div className="mb-6 flex gap-3 flex-wrap">
        {[
          { label: 'All Students', value: 'all' },
          { label: 'Top Performers', value: 'top' },
          { label: 'Needing Attention', value: 'atRisk' },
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
          <p className="text-slate-400">Loading students...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredStudents.map((student, idx) => (
            <ProCard key={student.id} glow>
              <div style={{ animationDelay: `${idx * 0.05}s` }} className="animate-fade-in">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{student.name || student.email}</h3>
                    <p className="text-slate-400 text-sm">{student.email}</p>
                  </div>
                  <div className="flex gap-2">
                    {topPerformers.some((tp) => tp.id === student.id) && (
                      <Badge variant="success">⭐ Top Performer</Badge>
                    )}
                    {atRiskStudents.some((ar) => ar.id === student.id) && (
                      <Badge variant="danger">⚠️ Attention Needed</Badge>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-slate-500 text-sm">Avg Score</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(student.averageScore || 0)}`}>
                      {(student.averageScore || 0).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">Quizzes Taken</p>
                    <p className="text-2xl font-bold text-blue-400">{student.quizzesTaken || 0}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">Avg Attempts</p>
                    <p className="text-2xl font-bold text-purple-400">{(student.avgAttempts || 0).toFixed(1)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">Proficiency</p>
                    <p className="text-2xl font-bold text-pink-400">{student.proficiencyLevel || 'N/A'}</p>
                  </div>
                </div>

                {student.weakTopics && student.weakTopics.length > 0 && (
                  <div>
                    <p className="text-slate-400 text-sm mb-2">Weak Topics:</p>
                    <div className="flex flex-wrap gap-2">
                      {student.weakTopics.map((topic) => (
                        <Badge key={topic} variant="danger">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ProCard>
          ))}

          {filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">No students in this category</p>
            </div>
          )}
        </div>
      )}
    </DashboardWrapper>
  );
}
