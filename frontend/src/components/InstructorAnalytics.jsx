import { useEffect, useState } from 'react';
import api from '../services/api';

export function StudentProgressViewer() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await api.get('/instructor/students/progress');
        setStudents(data);
      } catch (error) {
        console.error('Failed to load student progress', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading students...</div>;

  return (
    <div className="space-y-6">
      <div className="card p-6 animate-rise">
        <h2 className="font-heading text-2xl font-bold mb-4">Student Progress Overview</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <button
              key={student.studentId}
              onClick={() => setSelectedStudent(student)}
              className={`rounded-xl border-2 p-4 text-left transition ${
                selectedStudent?.studentId === student.studentId
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-slate-800">{student.studentName}</p>
                  <p className="text-xs text-slate-600">{student.studentEmail}</p>
                </div>
                <StatusBadge status={student.progressStatus} />
              </div>
              
              <div className="mt-3 space-y-1">
                <p className="text-sm"><span className="text-slate-600">Quizzes:</span> <span className="font-semibold">{student.totalQuizzesAttempted}</span></p>
                <p className="text-sm"><span className="text-slate-600">Average:</span> <span className="font-semibold">{student.overallAverageScore.toFixed(1)}%</span></p>
              </div>
            </button>
          ))}
        </div>

        {students.length === 0 && (
          <p className="text-slate-600 text-center py-8">No students yet.</p>
        )}
      </div>

      {selectedStudent && <StudentDetailedView student={selectedStudent} />}
    </div>
  );
}

function StudentDetailedView({ student }) {
  return (
    <div className="card p-6 animate-rise [animation-delay:100ms]">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="font-heading text-2xl font-bold text-slate-800">{student.studentName}</h3>
          <p className="text-slate-600">{student.studentEmail}</p>
        </div>
        <StatusBadge status={student.progressStatus} large />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricBox label="Total Quizzes" value={student.totalQuizzesAttempted} />
        <MetricBox label="Average Score" value={`${student.overallAverageScore.toFixed(1)}%`} />
        <MetricBox label="Strong Topics" value={student.strongTopics} />
        <MetricBox label="Weak Topics" value={student.weakTopics} />
      </div>

      {student.lastActivityDate && (
        <p className="text-sm text-slate-600 mb-6">
          Last activity: {new Date(student.lastActivityDate).toLocaleDateString()}
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold text-slate-800 mb-4">Topic-wise Performance</h4>
          <div className="space-y-3">
            {student.topicBreakdown.map((topic) => (
              <div key={topic.topicId} className="rounded-lg bg-slate-50 p-3">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-slate-800 text-sm">{topic.topicName}</p>
                  <span className={`text-xs px-2 py-1 rounded font-semibold ${
                    topic.averageScore >= 80 ? 'bg-green-100 text-green-800' :
                    topic.averageScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {topic.proficiencyLevel}
                  </span>
                </div>
                <div className="w-full bg-slate-300 rounded-full h-2">
                  <div
                    className="bg-sky-600 h-2 rounded-full transition-all"
                    style={{ width: `${topic.averageScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-1">{topic.averageScore.toFixed(1)}% • {topic.correctAnswers}/{topic.totalQuestions} correct</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-slate-800 mb-4">Recent Attempts ({student.recentAttempts.length})</h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {student.recentAttempts.map((attempt) => (
              <div key={attempt.attemptId} className="rounded-lg bg-slate-50 p-3">
                <p className="font-medium text-sm text-slate-800">{attempt.quizTitle}</p>
                <p className="text-xs text-slate-600">{attempt.topic} • {attempt.difficulty}</p>
                <p className="text-sm font-semibold text-slate-800 mt-1">
                  {attempt.scorePercentage.toFixed(1)}%
                </p>
                <p className="text-xs text-slate-600">{new Date(attempt.attemptedAt).toLocaleDateString()}</p>
              </div>
            ))}
            {student.recentAttempts.length === 0 && (
              <p className="text-sm text-slate-600">No attempts yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeakTopicsAnalyzer() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await api.get('/instructor/students/needing-attention');
        setStudents(data);
      } catch (error) {
        console.error('Failed to load students needing attention', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading analysis...</div>;

  return (
    <div className="card p-6 animate-rise [animation-delay:100ms]">
      <h2 className="font-heading text-2xl font-bold mb-4">⚠️ Students Needing Attention</h2>
      
      {students.length === 0 ? (
        <p className="text-slate-600 text-center py-8">All students are progressing well!</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {students.map((student) => (
            <div key={student.studentId} className="rounded-xl border-2 border-yellow-200 bg-yellow-50 p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-slate-800">{student.studentName}</p>
                  <p className="text-xs text-slate-600">{student.studentEmail}</p>
                </div>
                <span className="text-2xl">🚨</span>
              </div>
              
              <div className="space-y-2 text-sm">
                <p><span className="text-slate-600">Status:</span> <span className="font-semibold">{student.progressStatus}</span></p>
                <p><span className="text-slate-600">Score:</span> <span className="font-semibold">{student.overallAverageScore.toFixed(1)}%</span></p>
                <p><span className="text-slate-600">Weak Topics:</span> <span className="font-semibold">{student.weakTopics}</span></p>
              </div>

              {student.topicBreakdown.length > 0 && (
                <div className="mt-3 pt-3 border-t border-yellow-200">
                  <p className="text-xs font-semibold text-slate-800 mb-2">Priority Topics:</p>
                  <div className="flex flex-wrap gap-1">
                    {student.topicBreakdown
                      .filter(t => t.averageScore < 60)
                      .slice(0, 3)
                      .map(topic => (
                        <span key={topic.topicId} className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded">
                          {topic.topicName}
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TopPerformersShowcase() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await api.get('/instructor/students/top-performers');
        setStudents(data);
      } catch (error) {
        console.error('Failed to load top performers', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading) return <div className="card p-6 animate-pulse">Loading top performers...</div>;
  if (students.length === 0) return null;

  return (
    <div className="card p-6 animate-rise [animation-delay:140ms]">
      <h2 className="font-heading text-2xl font-bold mb-4">⭐ Top Performers</h2>
      
      <div className="space-y-3">
        {students.map((student, index) => (
          <div key={student.studentId} className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4">
            <div className="text-2xl font-bold text-green-700 w-10">#{index + 1}</div>
            
            <div className="flex-1">
              <p className="font-semibold text-slate-800">{student.studentName}</p>
              <p className="text-sm text-slate-600">{student.totalQuizzesAttempted} quizzes • {student.strongTopics} mastered topics</p>
            </div>
            
            <div className="text-right">
              <p className="text-2xl font-bold text-green-700">{student.overallAverageScore.toFixed(1)}%</p>
              <p className="text-xs text-slate-600">Average</p>
            </div>
          </div>
        ))}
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

function StatusBadge({ status, large = false }) {
  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    if (status.includes('EXCELLENT')) return 'bg-green-100 text-green-800';
    if (status.includes('GOOD')) return 'bg-blue-100 text-blue-800';
    if (status.includes('DEVELOPING')) return 'bg-yellow-100 text-yellow-800';
    if (status.includes('NEEDS_SUPPORT')) return 'bg-red-100 text-red-800';
    if (status.includes('NOT_STARTED')) return 'bg-gray-100 text-gray-800';
    return 'bg-slate-100 text-slate-800';
  };

  const statusText = status?.replace(/_/g, ' ') || 'Unknown';

  return (
    <span className={`${getStatusColor(status)} px-3 py-1 rounded-lg font-semibold ${large ? 'text-base' : 'text-xs'}`}>
      {statusText}
    </span>
  );
}
