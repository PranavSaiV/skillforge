import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export function Sidebar() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const user = auth?.user;
  const isInstructor = user?.role === 'INSTRUCTOR';

  if (!user) return null;

  const studentMenuItems = [
    { label: 'Dashboard', icon: '📊', path: '/student', id: 'dashboard' },
    { label: 'My Quizzes', icon: '📝', path: '/student/quizzes', id: 'quizzes' },
    { label: 'Performance', icon: '📈', path: '/student/analytics', id: 'analytics' },
    { label: 'Recommended', icon: '🎯', path: '/student/recommendations', id: 'recommendations' },
    { label: 'Learning Path', icon: '🛤️', path: '/student/learning-path', id: 'learning' },
  ];

  const instructorMenuItems = [
    { label: 'Dashboard', icon: '📊', path: '/instructor', id: 'dashboard' },
    { label: 'Courses', icon: '📚', path: '/instructor/courses', id: 'courses' },
    { label: 'Quizzes', icon: '❓', path: '/instructor/quizzes', id: 'quizzes' },
    { label: 'Materials', icon: '📄', path: '/instructor/materials', id: 'materials' },
    { label: 'Students', icon: '👥', path: '/instructor/students', id: 'students' },
    { label: 'Analytics', icon: '📊', path: '/instructor/analytics', id: 'analytics' },
  ];

  const menuItems = isInstructor ? instructorMenuItems : studentMenuItems;
  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-20 left-4 z-40 p-2 bg-[#5973e3] text-white rounded-lg"
      >
        {isOpen ? '✕' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-[#eef2ff] border-r border-indigo-100 overflow-y-auto transition-transform duration-300 md:translate-x-0 z-30 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.path);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition transform hover:scale-105 ${
                isActive(item.path)
                  ? 'bg-gradient-to-r from-[#5577e5] to-[#6a5fdb] text-white shadow-md'
                  : 'text-slate-700 hover:bg-indigo-50 hover:text-slate-900'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-semibold">{item.label}</span>
              {isActive(item.path) && <span className="ml-auto">→</span>}
            </button>
          ))}
        </nav>

        {/* User Info at Bottom */}
        <div className="absolute bottom-4 left-4 right-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">LOGGED IN AS</p>
          <p className="font-bold text-slate-800">{user.name}</p>
          <p className="text-xs text-indigo-600 mt-1">{isInstructor ? 'Instructor' : 'Student'}</p>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/30 top-16 z-20"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
