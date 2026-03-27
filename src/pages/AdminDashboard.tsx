import { useState, useEffect } from 'react';
import { UserProfile, Complaint } from '../types';
import { Trash2, MapPin, CheckCircle2, AlertCircle, Clock, Filter, Search, User, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface AdminDashboardProps {
  user: UserProfile;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const fetchComplaints = async () => {
    try {
      const response = await fetch('/api/complaints');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setComplaints(data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update');
      
      fetchComplaints(); // Refresh list
      
      if (selectedComplaint?.id === id) {
        setSelectedComplaint({ ...selectedComplaint, status: newStatus as any });
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const filteredComplaints = filterStatus === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filterStatus);

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    completed: complaints.filter(c => c.status === 'Completed').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-zinc-900 mb-2">Admin Dashboard</h1>
        <p className="text-zinc-500">Manage garbage reports and waste collection teams.</p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <div className="text-3xl font-bold text-zinc-900">{stats.total}</div>
          <div className="text-zinc-500 text-sm">Total Reports</div>
        </div>
        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-sm">
          <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
          <div className="text-amber-600 text-sm">Pending</div>
        </div>
        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 shadow-sm">
          <div className="text-3xl font-bold text-blue-600">{stats.inProgress}</div>
          <div className="text-blue-600 text-sm">In Progress</div>
        </div>
        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{stats.completed}</div>
          <div className="text-emerald-600 text-sm">Resolved</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Complaints List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-zinc-400" />
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-transparent text-sm font-bold text-zinc-700 outline-none"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search reports..."
                className="pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12 text-zinc-400">Loading complaints...</div>
            ) : filteredComplaints.map((complaint) => (
              <div 
                key={complaint.id} 
                onClick={() => setSelectedComplaint(complaint)}
                className={cn(
                  "bg-white p-6 rounded-3xl border cursor-pointer transition-all hover:shadow-md flex items-center space-x-6",
                  selectedComplaint?.id === complaint.id ? "border-emerald-500 ring-2 ring-emerald-50" : "border-zinc-100"
                )}
              >
                <img src={complaint.imageUrl} alt="Garbage" className="w-24 h-24 rounded-2xl object-cover" />
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                      complaint.status === 'Pending' ? "bg-amber-100 text-amber-700" :
                      complaint.status === 'In Progress' ? "bg-blue-100 text-blue-700" :
                      "bg-emerald-100 text-emerald-700"
                    )}>
                      {complaint.status}
                    </span>
                    <span className="text-zinc-400 text-xs">{format(new Date(complaint.createdAt), 'MMM d, h:mm a')}</span>
                  </div>
                  <h3 className="font-bold text-zinc-900 mb-1">{complaint.userName || 'Anonymous'}</h3>
                  <p className="text-zinc-500 text-sm line-clamp-1 mb-2">{complaint.description || 'No description'}</p>
                  <div className="flex items-center text-zinc-400 text-xs">
                    <MapPin className="h-3 w-3 mr-1" />
                    {complaint.latitude.toFixed(4)}, {complaint.longitude.toFixed(4)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-sm sticky top-24 overflow-hidden">
            {selectedComplaint ? (
              <div className="p-8">
                <img src={selectedComplaint.imageUrl} alt="Detail" className="w-full aspect-video rounded-3xl object-cover mb-8" />
                
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-2">Reported By</h3>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-zinc-500" />
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900">{selectedComplaint.userName}</div>
                        <div className="text-xs text-zinc-500">User ID: {selectedComplaint.userId.slice(0, 8)}...</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-2">Location</h3>
                    <div className="flex items-center space-x-2 text-zinc-700">
                      <MapPin className="h-5 w-5 text-emerald-600" />
                      <span className="font-medium">{selectedComplaint.latitude.toFixed(6)}, {selectedComplaint.longitude.toFixed(6)}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-2">Status Management</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {['Pending', 'In Progress', 'Completed'].map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusUpdate(selectedComplaint.id, s)}
                          className={cn(
                            "py-2 rounded-xl text-[10px] font-bold transition-all",
                            selectedComplaint.status === s 
                              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" 
                              : "bg-zinc-50 text-zinc-500 hover:bg-zinc-100"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedComplaint.aiValidation && (
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <div className="flex items-center space-x-2 text-emerald-700 mb-1">
                        <ShieldCheck className="h-4 w-4" />
                        <span className="text-xs font-bold uppercase">AI Validation</span>
                      </div>
                      <p className="text-xs text-emerald-600">{selectedComplaint.aiValidation.reason}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-20 text-center text-zinc-400">
                <Trash2 className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>Select a report to view details and manage status.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
