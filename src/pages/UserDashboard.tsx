import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserProfile, Complaint } from '../types';
import { Trash2, Clock, CheckCircle2, AlertCircle, Plus, ArrowRight, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface UserDashboardProps {
  user: UserProfile;
}

export default function UserDashboard({ user }: UserDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch(`/api/complaints?userId=${user.uid}`);
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setComplaints(data);
      } catch (error) {
        console.error("Error fetching complaints:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [user.uid]);

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    completed: complaints.filter(c => c.status === 'Completed').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-bold text-zinc-900 mb-2">Hello, {user.displayName || 'User'}!</h1>
          <p className="text-zinc-500">Here's an overview of your garbage reports.</p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-6 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
        >
          <Plus className="h-5 w-5" />
          <span>New Report</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        <StatCard label="Total Reports" value={stats.total} icon={<Trash2 className="h-6 w-6" />} color="bg-zinc-100 text-zinc-600" />
        <StatCard label="Pending" value={stats.pending} icon={<Clock className="h-6 w-6" />} color="bg-amber-100 text-amber-600" />
        <StatCard label="In Progress" value={stats.inProgress} icon={<AlertCircle className="h-6 w-6" />} color="bg-blue-100 text-blue-600" />
        <StatCard label="Resolved" value={stats.completed} icon={<CheckCircle2 className="h-6 w-6" />} color="bg-emerald-100 text-emerald-600" />
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-zinc-100 overflow-hidden">
        <div className="p-8 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">Recent Reports</h2>
          <Link to="/status" className="text-emerald-600 text-sm font-bold hover:underline flex items-center">
            View All <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-zinc-400">Loading reports...</div>
        ) : complaints.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="h-8 w-8 text-zinc-300" />
            </div>
            <p className="text-zinc-500 mb-6">You haven't reported any garbage yet.</p>
            <Link to="/report" className="text-emerald-600 font-bold hover:underline">
              Make your first report
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-zinc-50">
            {complaints.slice(0, 5).map((complaint) => (
              <div key={complaint.id} className="p-6 hover:bg-zinc-50 transition-colors flex items-center space-x-6">
                <img src={complaint.imageUrl} alt="Garbage" className="w-20 h-20 rounded-2xl object-cover" />
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                      complaint.status === 'Pending' ? "bg-amber-100 text-amber-700" :
                      complaint.status === 'In Progress' ? "bg-blue-100 text-blue-700" :
                      "bg-emerald-100 text-emerald-700"
                    )}>
                      {complaint.status}
                    </span>
                    <span className="text-zinc-400 text-xs">{format(new Date(complaint.createdAt), 'MMM d, h:mm a')}</span>
                  </div>
                  <p className="text-zinc-900 font-medium line-clamp-1 mb-1">
                    {complaint.description || 'No description provided'}
                  </p>
                  <div className="flex items-center text-zinc-400 text-xs">
                    <MapPin className="h-3 w-3 mr-1" />
                    {complaint.latitude.toFixed(4)}, {complaint.longitude.toFixed(4)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string, value: number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", color)}>
        {icon}
      </div>
      <div className="text-3xl font-bold text-zinc-900 mb-1">{value}</div>
      <div className="text-zinc-500 text-sm font-medium">{label}</div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
