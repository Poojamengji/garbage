import { Outlet, Link, useNavigate } from 'react-router-dom';
import { UserProfile } from '../types';
import { Trash2, LayoutDashboard, PlusCircle, List, LogOut, ShieldCheck } from 'lucide-react';

interface LayoutProps {
  user: UserProfile | null;
  onLogout: () => void;
  onAdminLogin: (email: string) => void;
}

export default function Layout({ user, onLogout, onAdminLogin }: LayoutProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const handleAdminLogin = () => {
    onAdminLogin('mengjipooja64@gmail.com');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2 text-emerald-700">
                <Trash2 className="h-8 w-8" />
                <span className="font-bold text-xl tracking-tight">EcoReport</span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  {user.role === 'user' ? (
                    <>
                      <Link to="/dashboard" className="text-zinc-600 hover:text-emerald-600 flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium">
                        <LayoutDashboard className="h-4 w-4" />
                        <span className="hidden sm:inline">Dashboard</span>
                      </Link>
                      <Link to="/report" className="bg-emerald-600 text-white hover:bg-emerald-700 flex items-center space-x-1 px-4 py-2 rounded-full text-sm font-medium transition-colors">
                        <PlusCircle className="h-4 w-4" />
                        <span>Report</span>
                      </Link>
                      <Link to="/status" className="text-zinc-600 hover:text-emerald-600 flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium">
                        <List className="h-4 w-4" />
                        <span className="hidden sm:inline">Status</span>
                      </Link>
                    </>
                  ) : (
                    <Link to="/admin" className="text-zinc-600 hover:text-emerald-600 flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  {user.email !== 'anonymous@ecoreport.com' && (
                    <button
                      onClick={handleLogout}
                      className="text-zinc-500 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                      title="Logout"
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-zinc-200 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-zinc-500 text-sm mb-4">
            &copy; {new Date().getFullYear()} Smart Garbage Reporting System. Built for a cleaner future.
          </p>
          {(!user || user.role !== 'admin') && (
            <button 
              onClick={handleAdminLogin}
              className="text-zinc-400 hover:text-emerald-600 text-xs font-medium transition-colors"
            >
              Admin Access
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
