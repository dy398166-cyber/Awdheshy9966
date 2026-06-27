export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: 'Father' | 'Mother' | 'Spouse' | 'Child' | 'Other';
  dob: string;
  aadhaarLast4: string;
  mobile?: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  address: string;
  state: string;
  district: string;
  dob: string;
  gender: string;
  occupation: string;
  photoURL: string;
  profileCompleteness: number; // 0 to 100
  createdAt: string;
  language?: 'en' | 'hi' | 'or';
  aadhaarLast4?: string;
  educationDetails?: string;
  familyMembers?: FamilyMember[];
}

export interface DocumentMeta {
  id: string;
  userId: string;
  name: string;
  category: 'Aadhaar' | 'PAN' | 'Passport Photo' | 'Signature' | 'Certificates' | 'Other';
  url: string; // Base64 or local URL for mock scan, or Storage URL
  isFavorite: boolean;
  expiryDate?: string;
  createdAt: string;
  status?: 'Missing' | 'Uploaded' | 'Verified';
  uploadedAt?: string;
  verifiedAt?: string;
}

export interface FormDraft {
  id: string;
  userId: string;
  serviceId: string;
  formData: Record<string, string>;
  updatedAt: string;
}

export interface AccessHistory {
  id: string;
  userId: string;
  serviceId: string;
  serviceName: string;
  openedAt: string;
  isSubmitted: boolean;
}

export interface FavoriteService {
  id: string;
  userId: string;
  serviceId: string;
}

export interface ApplicationTrack {
  id: string;
  userId: string;
  applicationNumber: string;
  serviceId: string;
  serviceName: string;
  notes: string;
  status: 'Applied' | 'Under Processing' | 'Approved' | 'Rejected';
  updatedAt: string;
}

export interface TicketReply {
  id: string;
  sender: 'user' | 'support';
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  replies: TicketReply[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  isRead?: boolean;
  createdAt: string;
  timestamp?: string;
  type?: 'announcement' | 'reminder' | 'system' | 'expiry' | 'info' | 'alert' | 'success' | 'update';
}

export interface ServiceDetail {
  id: string;
  name: string;
  category: string;
  description: string;
  requiredDocuments: string[];
  optionalDocuments?: string[];
  eligibilityInfo: string;
  externalLink: string;
}
