export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt: string;
}

export type ComplaintStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Complaint {
  id: string;
  userId: string;
  userName?: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  description?: string;
  status: ComplaintStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt?: string;
  aiValidation?: {
    isGarbage: boolean;
    confidence: number;
    reason: string;
  };
}
