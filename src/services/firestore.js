import { db, storage } from '../firebase';
import {
  collection, doc, addDoc, getDoc, getDocs, setDoc, updateDoc,
  deleteDoc, query, where, orderBy, serverTimestamp, onSnapshot,
} from 'firebase/firestore';

/* ────────────── Input Sanitization ────────────── */

/** Strip HTML tags and trim whitespace */
export function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '').trim();
}

/** Clamp a number within a range */
export function clampNumber(n, min, max) {
  const num = Number(n);
  if (isNaN(num)) return min;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

/* ────────────── Users ────────────── */

export async function createUserProfile(uid, data) {
  const clean = {
    uid,
    name: sanitize(data.name || ''),
    email: sanitize(data.email || ''),
    role: 'student',
    tier: 'free',
    photoURL: data.photoURL || null,
    downloadsCount: 0,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', uid), clean, { merge: true });
  return clean;
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { uid: snap.id, ...snap.data() } : null;
}

export async function updateUserProfile(uid, fields) {
  await updateDoc(doc(db, 'users', uid), fields);
}

export async function incrementDownloads(uid) {
  const profile = await getUserProfile(uid);
  if (profile) {
    await updateDoc(doc(db, 'users', uid), {
      downloadsCount: (profile.downloadsCount || 0) + 1,
    });
  }
}

export async function getAllUsers() {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
}

/* ────────────── Papers ────────────── */

export async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const MONGODB_SERVER_URL = import.meta.env.VITE_MONGODB_SERVER_URL || 'http://localhost:5000';

  const res = await fetch(`${MONGODB_SERVER_URL}/api/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const contentType = res.headers.get('content-type');
    let errorMessage = 'Failed to upload file to server';
    if (contentType && contentType.includes('application/json')) {
      const err = await res.json();
      errorMessage = err.error || errorMessage;
    } else {
      const text = await res.text();
      errorMessage = `Server Error: ${res.status}`;
    }
    throw new Error(errorMessage);
  }

  const data = await res.json();
  return data.fileUrl; // e.g., http://localhost:5000/api/files/12345
}

export async function addPaper(data, file) {
  let fileUrl = '';
  let fileExtension = '';

  if (file) {
    fileUrl = await uploadFile(file);
    const match = file.name.match(/\.([^.]+)$/);
    if (match) fileExtension = match[1].toLowerCase();
  }

  const paper = {
    university: sanitize(data.university),
    course: sanitize(data.course),
    subject: sanitize(data.subject),
    year: clampNumber(data.year, 1990, 2099),
    fileUrl,
    fileExtension,
    isPremium: !!data.isPremium,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'papers'), paper);
  return { id: docRef.id, ...paper };
}

export async function fetchPapers() {
  const snap = await getDocs(
    query(collection(db, 'papers'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export function subscribePapers(callback) {
  const q = query(collection(db, 'papers'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

export async function deletePaper(paperId, fileUrl) {
  await deleteDoc(doc(db, 'papers', paperId));
  
  // Clean up MongoDB files via API
  const MONGODB_SERVER_URL = import.meta.env.VITE_MONGODB_SERVER_URL || 'http://localhost:5000';
  
  const deleteFile = async (url) => {
    if (!url) return;
    const parts = url.split('/');
    const fileId = parts[parts.length - 1]; // extract ID from the end of the URL
    try {
      await fetch(`${MONGODB_SERVER_URL}/api/files/${fileId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Failed to delete file from MongoDB:', err);
    }
  };

  await deleteFile(fileUrl);
}

/* ────────────── Study Plans ────────────── */

export async function savePlan(userId, plan) {
  const clean = {
    userId,
    subject: sanitize(plan.subject),
    totalChapters: clampNumber(plan.totalChapters, 1, 500),
    examDate: plan.examDate,
    dailySchedule: plan.dailySchedule,
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'study_plans'), clean);
  return { id: docRef.id, ...clean };
}

export async function fetchPlans(userId) {
  const snap = await getDocs(
    query(collection(db, 'study_plans'), where('userId', '==', userId))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updatePlan(planId, fields) {
  await updateDoc(doc(db, 'study_plans', planId), fields);
}

export async function removePlan(planId) {
  await deleteDoc(doc(db, 'study_plans', planId));
}
