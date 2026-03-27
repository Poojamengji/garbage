import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { UserProfile } from './types';
import { Loader2 } from 'lucide-react';
import Layout from './components/Layout';
import Home from './pages/Home';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import UploadComplaint from './pages/UploadComplaint';
import ComplaintStatus from './pages/ComplaintStatus';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const storedUser = localStorage.getItem('ecoreport_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(!user);

  useEffect(() => {
    if (!user) {
      // Create a guest user if none exists
      const guestId = 'guest_' + Math.random().toString(36).substr(2, 9);
      const newProfile: UserProfile = {
        uid: guestId,
        email: 'guest@ecoreport.com',
        displayName: 'Guest User',
        role: 'user',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('ecoreport_user', JSON.stringify(newProfile));
      setUser(newProfile);
    }
    setLoading(false);
  }, [user]);

  const handleAdminLogin = (email: string) => {
    const adminProfile: UserProfile = {
      uid: 'admin_123',
      email: email,
      displayName: 'Admin User',
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('ecoreport_user', JSON.stringify(adminProfile));
    setUser(adminProfile);
  };

  const handleLogout = () => {
    localStorage.removeItem('ecoreport_user');
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 text-emerald-600 animate-spin" />
          <p className="text-zinc-500 font-medium">Initializing EcoReport...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout user={user} onLogout={handleLogout} onAdminLogin={handleAdminLogin} />}>
          <Route index element={<Home />} />
          
          <Route element={<ProtectedRoute user={user} allowedRoles={['user', 'admin']} />}>
            <Route path="dashboard" element={<UserDashboard user={user!} />} />
            <Route path="report" element={<UploadComplaint user={user!} />} />
            <Route path="status" element={<ComplaintStatus user={user!} />} />
          </Route>

          <Route element={<ProtectedRoute user={user} allowedRoles={['admin']} />}>
            <Route path="admin" element={<AdminDashboard user={user!} />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
