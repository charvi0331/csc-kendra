import type { Timestamp } from 'firebase/firestore';

export type ServiceCategory =
  | 'printing-scanning'
  | 'pan-aadhaar'
  | 'certificates'
  | 'voter-passport'
  | 'online-jobs'
  | 'govt-banking';

export type RequestStatus =
  | 'submitted'
  | 'verification'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type AnnouncementCategory =
  | 'online-jobs'
  | 'govt-notice'
  | 'scholarship'
  | 'admit-card';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  fee: number;
  feeUnit?: string;
  turnaround: string;
  description: string;
  requiredDocs: string[];
  isCustom?: boolean;
  isActive?: boolean;
}

export interface ServiceRequest {
  id: string;
  tokenCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceId: string;
  serviceTitle: string;
  category: ServiceCategory;
  status: RequestStatus;
  estimatedFee: number;
  notes: string;
  adminRemarks: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  category: AnnouncementCategory;
  deadline: string;
  description: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  isFallback?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  role: 'customer';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}
