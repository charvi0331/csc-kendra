import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db } from '../firebase';
import type {
  AnnouncementCategory,
  AnnouncementItem,
  RequestStatus,
  ServiceCategory,
  ServiceItem,
  ServiceRequest,
} from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateTokenCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CCC-';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function ensureUserProfile(user: User, phone = ''): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const safeName = (user.displayName || user.email?.split('@')[0] || 'Customer').slice(0, 80);
    const safeEmail = (user.email || 'customer@example.com').slice(0, 120);
    const safePhone = phone.trim().slice(0, 20);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: safeName,
        email: safeEmail,
        phone: safePhone,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (safePhone && snap.data().phone !== safePhone) {
      await updateDoc(userRef, {
        displayName: safeName,
        phone: safePhone,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfilePhone(uid: string): Promise<string> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      return typeof data.phone === 'string' ? data.phone : '';
    }
    return '';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CreateRequestPayload {
  customerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceId: string;
  serviceTitle: string;
  category: ServiceCategory;
  estimatedFee: number;
  notes: string;
}

export async function createServiceRequest(payload: CreateRequestPayload): Promise<string> {
  const requestId = generateId('req');
  const tokenCode = generateTokenCode();
  const path = `requests/${requestId}`;

  const cleanServiceId = payload.serviceId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'custom';

  try {
    await setDoc(doc(db, 'requests', requestId), {
      tokenCode,
      customerUid: payload.customerUid,
      customerName: payload.customerName.trim().slice(0, 80),
      customerPhone: payload.customerPhone.trim().slice(0, 20),
      customerEmail: payload.customerEmail.trim().slice(0, 120),
      serviceId: cleanServiceId,
      serviceTitle: payload.serviceTitle.trim().slice(0, 120),
      category: payload.category,
      status: 'submitted',
      estimatedFee: Math.max(0, Math.min(50000, Math.round(payload.estimatedFee))),
      notes: payload.notes.trim().slice(0, 1000),
      adminRemarks: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return tokenCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelCustomerRequest(requestId: string): Promise<void> {
  const path = `requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'requests', requestId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateRequest(
  requestId: string,
  updates: {
    status: RequestStatus;
    adminRemarks: string;
    estimatedFee: number;
  },
): Promise<void> {
  const path = `requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'requests', requestId), {
      status: updates.status,
      adminRemarks: updates.adminRemarks.trim().slice(0, 500),
      estimatedFee: Math.max(0, Math.min(50000, Math.round(updates.estimatedFee))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteRequest(requestId: string): Promise<void> {
  const path = `requests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'requests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCustomerRequests(
  uid: string,
  onData: (items: ServiceRequest[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'requests';
  const q = query(
    collection(db, path),
    where('customerUid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: ServiceRequest[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceRequest, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeAllRequestsAdmin(
  onData: (items: ServiceRequest[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'requests';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: ServiceRequest[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceRequest, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function fetchActiveAnnouncements(): Promise<AnnouncementItem[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AnnouncementItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAnnouncementsAdmin(): Promise<AnnouncementItem[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AnnouncementItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAnnouncement(payload: {
  title: string;
  category: AnnouncementCategory;
  deadline: string;
  description: string;
  createdBy: string;
}): Promise<void> {
  const id = generateId('ann');
  const path = `announcements/${id}`;
  try {
    await setDoc(doc(db, 'announcements', id), {
      title: payload.title.trim().slice(0, 140),
      category: payload.category,
      deadline: payload.deadline.trim().slice(0, 40),
      description: payload.description.trim().slice(0, 500),
      isActive: true,
      createdBy: payload.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAnnouncementActive(id: string, isActive: boolean): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await updateDoc(doc(db, 'announcements', id), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchActiveCustomServices(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ServiceItem, 'id'>),
      isCustom: true,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCustomService(payload: {
  title: string;
  category: ServiceCategory;
  fee: number;
  turnaround: string;
  description: string;
  requiredDocs: string[];
}): Promise<void> {
  const id = generateId('svc');
  const path = `services/${id}`;
  const cleanDocs = payload.requiredDocs
    .map((d) => d.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 10);

  if (cleanDocs.length === 0) {
    cleanDocs.push('Aadhaar Card / Valid ID Proof');
  }

  try {
    await setDoc(doc(db, 'services', id), {
      title: payload.title.trim().slice(0, 120),
      category: payload.category,
      fee: Math.max(0, Math.min(50000, Math.round(payload.fee))),
      turnaround: payload.turnaround.trim().slice(0, 60),
      description: payload.description.trim().slice(0, 400),
      requiredDocs: cleanDocs,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCustomService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
