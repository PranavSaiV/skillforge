import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export function ProHeader() {
  const { auth, logout } = useAuth();
  const user = auth?.user;
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const isInstructor = user?.role === 'INSTRUCTOR';
  const navItems = isInstructor
    ? [
        { label: 'Dashboard', path: '/instructor' },
        { label: 'Courses', path: '/instructor/courses' },
        { label: 'Quizzes', path: '/instructor/quizzes' },
        { label: 'Materials', path: '/instructor/materials' },
        { label: 'Students', path: '/instructor/students' },
        { label: 'Analytics', path: '/instructor/analytics' },
      ]
    : [
        { label: 'Dashboard', path: '/student' },
        { label: 'Courses', path: '/student' },
        { label: 'Quizzes', path: '/student/quizzes' },
        { label: 'Analytics', path: '/student/analytics' },
        { label: 'Recommended', path: '/student/recommendations' },
      ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#4f73df] via-[#5f6de2] to-[#785ad7] border-b border-indigo-300/40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer hover:opacity-90 transition" onClick={() => navigate(isInstructor ? '/instructor' : '/student')}>
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shadow-sm border border-white/25">
              <span className="text-white font-bold text-base">SF</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">SkillForge</h1>
              <p className="text-[11px] text-indigo-100 font-semibold tracking-widest">ADAPTIVE LEARNING</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-2 py-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-white/90 hover:text-white transition text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl bg-white/10 border border-white/25">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-white">{user?.name}</p>
                <p className="text-xs text-indigo-100 font-semibold">{user?.role === 'INSTRUCTOR' ? 'INSTRUCTOR' : 'STUDENT'}</p>
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-white/15 transition text-white font-bold"
              >
                ⋮
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-2">
                  <button className="w-full text-left px-4 py-3 text-slate-700 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-2">
                    ⚙️ Settings
                  </button>
                  <button className="w-full text-left px-4 py-3 text-slate-700 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-2">
                    ❓ Help & Support
                  </button>
                  <button className="w-full text-left px-4 py-3 text-slate-700 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-2">
                    📊 Profile Stats
                  </button>
                  <hr className="border-slate-200 my-2" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 transition text-sm font-bold flex items-center gap-2"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
