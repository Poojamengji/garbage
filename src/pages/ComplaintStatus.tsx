import { useState, useEffect } from 'react';
import { UserProfile, Complaint } from '../types';
import { format } from 'date-fns';
import { MapPin, Clock, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';

interface ComplaintStatusProps {
  user: UserProfile;
}

export default function ComplaintStatus({ user }: ComplaintStatusProps) {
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

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-zinc-900 mb-2">My Reports</h1>
        <p className="text-zinc-500">Track the progress of your garbage collection requests.</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-zinc-400">Loading your reports...</div>
      ) : complaints.length === 0 ? (
        <div className="bg-white p-20 rounded-[2.5rem] border border-zinc-100 text-center shadow-sm">
          <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="h-10 w-10 text-zinc-300" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">No reports found</h2>
          <p className="text-zinc-500">You haven't submitted any garbage reports yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="bg-white rounded-[2rem] border border-zinc-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-64 h-48 md:h-auto overflow-hidden">
                  <img src={complaint.imageUrl} alt="Garbage" className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        complaint.status === 'Pending' ? "bg-amber-100 text-amber-600" :
                        complaint.status === 'In Progress' ? "bg-blue-100 text-blue-600" :
                        "bg-emerald-100 text-emerald-600"
                      )}>
                        {complaint.status === 'Pending' ? <Clock className="h-5 w-5" /> :
                         complaint.status === 'In Progress' ? <AlertCircle className="h-5 w-5" /> :
                         <CheckCircle2 className="h-5 w-5" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Status</div>
                        <div className={cn(
                          "font-bold",
                          complaint.status === 'Pending' ? "text-amber-600" :
                          complaint.status === 'In Progress' ? "text-blue-600" :
                          "text-emerald-600"
                        )}>
                          {complaint.status}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Reported On</div>
                      <div className="font-bold text-zinc-900">{format(new Date(complaint.createdAt), 'MMM d, yyyy')}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Description</h4>
                      <p className="text-zinc-700">{complaint.description || 'No description provided.'}</p>
                    </div>
                    <div className="flex items-center text-zinc-500 text-sm">
                      <MapPin className="h-4 w-4 mr-2 text-emerald-600" />
                      <span>Location: {complaint.latitude.toFixed(6)}, {complaint.longitude.toFixed(6)}</span>
                    </div>
                  </div>

                  {complaint.status === 'Completed' && (
                    <div className="mt-8 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                      <div className="flex items-center space-x-3 text-emerald-700">
                        <CheckCircle2 className="h-5 w-5" />
                        <span className="font-bold">This issue has been resolved!</span>
                      </div>
                      <span className="text-xs text-emerald-600 font-medium">
                        Resolved on {complaint.updatedAt ? format(new Date(complaint.updatedAt), 'MMM d') : 'recently'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
