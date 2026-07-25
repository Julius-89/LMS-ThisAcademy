import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold text-sm">
              TA
            </div>
            <span className="text-lg font-semibold text-slate-900">ThisAcademy</span>
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-slate-600 sm:inline">
                {user.name}
                <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 capitalize">
                  {user.role}
                </span>
              </span>
              <Link
                to={user.role === 'teacher' ? '/teacher' : '/student'}
                className="text-sm font-medium text-slate-600 hover:text-brand-600"
              >
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm py-1.5">
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
