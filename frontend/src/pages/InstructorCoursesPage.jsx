import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge } from '../components/ProComponents';

export default function InstructorCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', difficultyLevel: 'MEDIUM' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const loadCourses = async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        difficultyLevel: form.difficultyLevel,
      };
      await api.post('/courses', payload);
      setStatus('✅ Course created successfully!');
      setForm({ title: '', difficultyLevel: 'MEDIUM' });
      setShowForm(false);
      loadCourses();
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Failed to create course';
      setStatus(`❌ ${backendMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this course?')) {
      try {
        await api.delete(`/courses/${id}`);
        setStatus('✅ Course deleted');
        loadCourses();
        setTimeout(() => setStatus(''), 2000);
      } catch (error) {
        const backendMessage =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          'Failed to delete course';
        setStatus(`❌ ${backendMessage}`);
      }
    }
  };

  return (
    <DashboardWrapper title="📚 Course Management" subtitle="Create and manage your courses">
      {status && (
        <div className={`mb-6 p-4 rounded-lg ${status.includes('✅') ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
          {status}
        </div>
      )}

      <div className="mb-8">
        {!showForm ? (
          <ProButton variant="primary" size="lg" onClick={() => setShowForm(true)}>
            + Create New Course
          </ProButton>
        ) : (
          <ProCard glow className="mb-6">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">New Course</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400 focus:border-indigo-400 focus:outline-none"
                placeholder="Course Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
              <select
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400 focus:outline-none"
                value={form.difficultyLevel}
                onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}
                required
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
              <div className="flex gap-3">
                <ProButton type="submit" variant="primary" disabled={loading}>
                  {loading ? '⏳ Creating...' : '✅ Create Course'}
                </ProButton>
                <ProButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </ProButton>
              </div>
            </form>
          </ProCard>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <ProCard key={course.id} glow>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{course.title || 'Untitled Course'}</h3>
            <p className="text-slate-600 text-sm mb-4">Difficulty: {course.difficultyLevel || 'MEDIUM'}</p>
            <div className="flex items-center justify-between">
              <Badge label={course.difficultyLevel || 'MEDIUM'} variant="info" />
              <button
                onClick={() => handleDelete(course.id)}
                className="text-red-600 hover:text-red-700 text-sm font-bold"
              >
                Delete
              </button>
            </div>
          </ProCard>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-slate-500">No courses yet. Create your first course!</p>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
}
