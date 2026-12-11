import { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardWrapper } from '../components/DashboardWrapper';
import { ProCard, ProButton, Badge, StatCard } from '../components/ProComponents';

export default function InstructorMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    courseId: '',
    subject: '',
    title: '',
    description: '',
    youtubeUrl: '',
    pdfUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const loadData = async () => {
    try {
      const [m, c] = await Promise.all([
        api.get('/instructor/materials'),
        api.get('/courses'),
      ]);
      setMaterials(m.data || []);
      setCourses(c.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/instructor/materials', {
        ...form,
        courseId: form.courseId ? Number(form.courseId) : null,
      });
      setStatus('✅ Material uploaded successfully!');
      setForm({
        courseId: '',
        subject: '',
        title: '',
        description: '',
        youtubeUrl: '',
        pdfUrl: '',
      });
      setShowForm(false);
      loadData();
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      setStatus('❌ Failed to upload material');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this material?')) {
      try {
        await api.delete(`/instructor/materials/${id}`);
        setStatus('✅ Material deleted');
        loadData();
      } catch (error) {
        setStatus('❌ Failed to delete material');
      }
    }
  };

  return (
    <DashboardWrapper
      title="📄 Learning Materials"
      subtitle="Upload and manage course materials, videos, and resources"
    >
      {status && (
        <div className={`mb-6 p-4 rounded-lg ${status.includes('✅') ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
          {status}
        </div>
      )}

      <div className="mb-8">
        {!showForm ? (
          <ProButton variant="primary" size="lg" onClick={() => setShowForm(true)}>
            📤 Upload Material
          </ProButton>
        ) : (
          <ProCard glow className="mb-6">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Upload New Material</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 focus:border-indigo-400"
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              >
                <option value="">Select Course (Optional)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>

              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />

              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="Material Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />

              <textarea
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="Description"
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="YouTube URL (Optional)"
                value={form.youtubeUrl}
                onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              />

              <input
                className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 placeholder-slate-400"
                placeholder="PDF URL (Optional)"
                value={form.pdfUrl}
                onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })}
              />

              <div className="flex gap-3">
                <ProButton type="submit" variant="primary" disabled={loading}>
                  {loading ? '⏳ Uploading...' : '✅ Upload'}
                </ProButton>
                <ProButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </ProButton>
              </div>
            </form>
          </ProCard>
        )}
      </div>

      <div className="space-y-4">
        {materials.map((material) => (
          <ProCard key={material.id} glow>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{material.title || 'Untitled Material'}</h3>
                <p className="text-slate-600 text-sm mt-1">{material.subject || 'General'}</p>
                <p className="text-slate-600 text-sm mt-2">{material.description || 'No description added.'}</p>
                <div className="flex gap-2 mt-4">
                  {material.youtubeUrl && (
                    <a
                      href={material.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-bold"
                    >
                      🎥 Watch Video
                    </a>
                  )}
                  {material.pdfUrl && (
                    <a
                      href={material.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-bold"
                    >
                      📖 View PDF
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(material.id)}
                className="text-red-600 hover:text-red-700 text-sm font-bold ml-4"
              >
                Delete
              </button>
            </div>
          </ProCard>
        ))}
        {materials.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No materials yet. Upload your first material!</p>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
}
