import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import type { AppState, BillingCycle, ProFeatureKey, SrsCardState } from '../types';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminUser,
} from '../firebase';

export type WaitlistFeatureInterest = ProFeatureKey | 'general';

export interface WaitlistEntry {
  id: string;
  email: string;
  interestedFeature: WaitlistFeatureInterest;
  preferredCycle: BillingCycle;
  consentAccepted: boolean;
  sourceScreen: string;
  createdAtMs: number | null;
}

export interface CloudProgressPayload {
  score: number;
  streak: number;
  answered: number;
  correct: number;
  masteredIds: string[];
  errorIds: string[];
  errorKinds: Record<string, 'exam' | 'quiz' | 'sentence'>;
  examAnswers: Record<string, { isCorrect: boolean }>;
  srsCards: Record<string, SrsCardState>;
  dailyChallenge: AppState['dailyChallenge'];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_PATTERN.test(trimmed);
}

export async function submitWaitlistSignup(params: {
  email: string;
  interestedFeature: WaitlistFeatureInterest;
  preferredCycle: BillingCycle;
  sourceScreen?: string;
}): Promise<{ id: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (!isValidEmailFormat(normalizedEmail)) {
    throw new Error('Inserisci un indirizzo email valido.');
  }

  const path = 'waitlist';
  try {
    const ref = await addDoc(collection(db, path), {
      email: normalizedEmail,
      interestedFeature: params.interestedFeature,
      preferredCycle: params.preferredCycle,
      consentAccepted: true,
      sourceScreen: (params.sourceScreen || 'paywall_modal').slice(0, 40),
      createdAt: serverTimestamp(),
    });
    return { id: ref.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchWaitlistSignupsAdmin(): Promise<WaitlistEntry[]> {
  if (!isAdminUser(auth.currentUser)) {
    return [];
  }
  const path = 'waitlist';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as {
        email?: string;
        interestedFeature?: WaitlistFeatureInterest;
        preferredCycle?: BillingCycle;
        consentAccepted?: boolean;
        sourceScreen?: string;
        createdAt?: Timestamp | null;
      };
      return {
        id: d.id,
        email: data.email ?? '',
        interestedFeature: data.interestedFeature ?? 'general',
        preferredCycle: data.preferredCycle ?? 'yearly',
        consentAccepted: Boolean(data.consentAccepted),
        sourceScreen: data.sourceScreen ?? 'paywall_modal',
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteWaitlistSignupAdmin(signupId: string): Promise<void> {
  if (!isAdminUser(auth.currentUser)) return;
  const path = `waitlist/${signupId}`;
  try {
    await deleteDoc(doc(db, 'waitlist', signupId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadWaitlistCsv(entries: WaitlistEntry[]): void {
  const header = ['Email', 'Funzione Richiesta', 'Piano Preferito', 'Data Iscrizione'];
  const rows = entries.map((e) => [
    escapeCsvCell(e.email),
    escapeCsvCell(e.interestedFeature),
    escapeCsvCell(e.preferredCycle === 'yearly' ? 'Annuale' : 'Mensile'),
    escapeCsvCell(e.createdAtMs ? new Date(e.createdAtMs).toISOString() : ''),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hsk1-pro-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutCloudAccount(): Promise<void> {
  await signOut(auth);
}

function trimMap<T>(record: Record<string, T>, maxEntries: number): Record<string, T> {
  const keys = Object.keys(record);
  if (keys.length <= maxEntries) return record;
  const out: Record<string, T> = {};
  for (const k of keys.slice(0, maxEntries)) {
    out[k] = record[k];
  }
  return out;
}

export function extractCloudProgress(state: AppState): CloudProgressPayload {
  return {
    score: Math.max(0, Math.min(10000000, Math.round(state.score))),
    streak: Math.max(0, Math.min(100000, Math.round(state.streak))),
    answered: Math.max(0, Math.min(1000000, Math.round(state.answered))),
    correct: Math.max(0, Math.min(1000000, Math.round(state.correct))),
    masteredIds: state.masteredIds.slice(0, 500),
    errorIds: state.errorIds.slice(0, 500),
    errorKinds: trimMap(state.errorKinds, 500),
    examAnswers: trimMap(state.examAnswers, 500),
    srsCards: trimMap(state.srsCards, 500),
    dailyChallenge: {
      dailyStreak: Math.max(0, Math.min(10000, Math.round(state.dailyChallenge.dailyStreak))),
      lastCompletedDate: state.dailyChallenge.lastCompletedDate
        ? state.dailyChallenge.lastCompletedDate.slice(0, 16)
        : null,
      totalCompleted: Math.max(
        0,
        Math.min(100000, Math.round(state.dailyChallenge.totalCompleted))
      ),
    },
  };
}

export async function loadUserProgressFromCloud(
  uid: string
): Promise<{ exists: boolean; data: CloudProgressPayload | null }> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return { exists: false, data: null };
    }
    const raw = snap.data() as Partial<CloudProgressPayload>;
    return {
      exists: true,
      data: {
        score: typeof raw.score === 'number' ? raw.score : 0,
        streak: typeof raw.streak === 'number' ? raw.streak : 0,
        answered: typeof raw.answered === 'number' ? raw.answered : 0,
        correct: typeof raw.correct === 'number' ? raw.correct : 0,
        masteredIds: Array.isArray(raw.masteredIds) ? raw.masteredIds : [],
        errorIds: Array.isArray(raw.errorIds) ? raw.errorIds : [],
        errorKinds: raw.errorKinds && typeof raw.errorKinds === 'object' ? raw.errorKinds : {},
        examAnswers: raw.examAnswers && typeof raw.examAnswers === 'object' ? raw.examAnswers : {},
        srsCards: raw.srsCards && typeof raw.srsCards === 'object' ? raw.srsCards : {},
        dailyChallenge:
          raw.dailyChallenge && typeof raw.dailyChallenge === 'object'
            ? {
                dailyStreak: Number(raw.dailyChallenge.dailyStreak || 0),
                lastCompletedDate: raw.dailyChallenge.lastCompletedDate ?? null,
                totalCompleted: Number(raw.dailyChallenge.totalCompleted || 0),
              }
            : { dailyStreak: 0, lastCompletedDate: null, totalCompleted: 0 },
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProgressToCloud(
  uid: string,
  email: string | null,
  progress: CloudProgressPayload,
  docKnownToExist: boolean
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const safeEmail = email ? email.slice(0, 160) : null;

  if (docKnownToExist) {
    try {
      await updateDoc(ref, {
        email: safeEmail,
        score: progress.score,
        streak: progress.streak,
        answered: progress.answered,
        correct: progress.correct,
        masteredIds: progress.masteredIds,
        errorIds: progress.errorIds,
        errorKinds: progress.errorKinds,
        examAnswers: progress.examAnswers,
        srsCards: progress.srsCards,
        dailyChallenge: progress.dailyChallenge,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('No document to update') && !msg.includes('not-found')) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      // Fall through to initial setDoc if document does not exist yet
    }
  }

  try {
    await setDoc(ref, {
      uid,
      email: safeEmail,
      score: progress.score,
      streak: progress.streak,
      answered: progress.answered,
      correct: progress.correct,
      masteredIds: progress.masteredIds,
      errorIds: progress.errorIds,
      errorKinds: progress.errorKinds,
      examAnswers: progress.examAnswers,
      srsCards: progress.srsCards,
      dailyChallenge: progress.dailyChallenge,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function mergeLocalAndCloudProgress(
  local: CloudProgressPayload,
  cloud: CloudProgressPayload
): CloudProgressPayload {
  const masteredSet = new Set<string>([...local.masteredIds, ...cloud.masteredIds]);
  const errorSet = new Set<string>([...local.errorIds, ...cloud.errorIds]);
  masteredSet.forEach((id) => errorSet.delete(id));

  const mergedExamAnswers: Record<string, { isCorrect: boolean }> = { ...cloud.examAnswers };
  for (const [k, v] of Object.entries(local.examAnswers)) {
    if (!mergedExamAnswers[k] || v.isCorrect) {
      mergedExamAnswers[k] = v;
    }
  }

  const mergedSrs: Record<string, SrsCardState> = { ...cloud.srsCards };
  for (const [k, v] of Object.entries(local.srsCards)) {
    const existing = mergedSrs[k];
    if (!existing || v.lastReviewedAt >= existing.lastReviewedAt) {
      mergedSrs[k] = v;
    }
  }

  const lastDate =
    local.dailyChallenge.lastCompletedDate && cloud.dailyChallenge.lastCompletedDate
      ? local.dailyChallenge.lastCompletedDate >= cloud.dailyChallenge.lastCompletedDate
        ? local.dailyChallenge.lastCompletedDate
        : cloud.dailyChallenge.lastCompletedDate
      : local.dailyChallenge.lastCompletedDate || cloud.dailyChallenge.lastCompletedDate;

  return {
    score: Math.max(local.score, cloud.score),
    streak: Math.max(local.streak, cloud.streak),
    answered: Math.max(local.answered, cloud.answered),
    correct: Math.max(local.correct, cloud.correct),
    masteredIds: Array.from(masteredSet).slice(0, 500),
    errorIds: Array.from(errorSet).slice(0, 500),
    errorKinds: trimMap({ ...cloud.errorKinds, ...local.errorKinds }, 500),
    examAnswers: trimMap(mergedExamAnswers, 500),
    srsCards: trimMap(mergedSrs, 500),
    dailyChallenge: {
      dailyStreak: Math.max(local.dailyChallenge.dailyStreak, cloud.dailyChallenge.dailyStreak),
      lastCompletedDate: lastDate,
      totalCompleted: Math.max(
        local.dailyChallenge.totalCompleted,
        cloud.dailyChallenge.totalCompleted
      ),
    },
  };
}
