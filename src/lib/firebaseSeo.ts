import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const GSC_READONLY_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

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

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

// Strictly in-memory OAuth access token for Google Search Console API (never persisted to localStorage)
let inMemoryGscAccessToken: string | null = null;
let connectionTested = false;

function getFirebaseServices(): { app: FirebaseApp; auth: Auth; db: Firestore } {
  if (!cachedApp) {
    cachedApp = initializeApp(firebaseConfig);
    cachedDb = getFirestore(cachedApp, firebaseConfig.firestoreDatabaseId);
    cachedAuth = getAuth(cachedApp);
  }
  return {
    app: cachedApp,
    auth: cachedAuth!,
    db: cachedDb!,
  };
}

export function getFirebaseAuthInstance(): Auth {
  return getFirebaseServices().auth;
}

export function getFirebaseDbInstance(): Firestore {
  return getFirebaseServices().db;
}

export function getGscAccessToken(): string | null {
  return inMemoryGscAccessToken;
}

export function clearGscAccessToken(): void {
  inMemoryGscAccessToken = null;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getFirebaseAuthInstance();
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

export async function testFirestoreConnection(): Promise<{ ok: boolean; error?: string }> {
  if (typeof window === 'undefined') {
    return { ok: true };
  }
  const db = getFirebaseDbInstance();
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    connectionTested = true;
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return { ok: false, error: message };
  }
}

export function wasConnectionTested(): boolean {
  return connectionTested;
}

export function subscribeSeoAuth(cb: (user: User | null) => void): () => void {
  const auth = getFirebaseAuthInstance();
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      inMemoryGscAccessToken = null;
    }
    cb(user);
  });
}

export async function signInWithGoogleSearchConsole(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const auth = getFirebaseAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.addScope(GSC_READONLY_SCOPE);
  provider.setCustomParameters({
    prompt: 'consent select_account',
    include_granted_scopes: 'true',
  });
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  inMemoryGscAccessToken = credential?.accessToken || null;
  return {
    user: result.user,
    accessToken: inMemoryGscAccessToken,
  };
}

export async function signOutSeoWorkspace(): Promise<void> {
  const auth = getFirebaseAuthInstance();
  inMemoryGscAccessToken = null;
  await signOut(auth);
}

// ---------- Blueprint-Synchronized Types & Validation ----------

export type KeywordCategory = 'primary' | 'secondary' | 'custom';
export type PriorityLevel = 'high' | 'medium' | 'low';

export interface TrackedKeywordDoc {
  id: string;
  keyword: string;
  category: KeywordCategory;
  targetPage: string;
  country: string;
  priority: PriorityLevel;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CompetitorAuditDoc {
  id: string;
  url: string;
  domain: string;
  companyName: string;
  title: string;
  metaDescription: string;
  h1Summary: string;
  headingsCount: number;
  internalLinkCount: number;
  wordCountEstimate: number;
  hasViewport: boolean;
  hasSchema: boolean;
  contentGaps: string;
  fetchStatus: 'ok' | 'blocked' | 'error' | 'manual';
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SeoTaskDoc {
  id: string;
  problem: string;
  recommendedFix: string;
  relevantPage: string;
  priority: PriorityLevel;
  expectedBenefit: string;
  status: 'pending' | 'in_progress' | 'done';
  weekLabel: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BacklinkDoc {
  id: string;
  referringSite: string;
  sourceUrl: string;
  destinationUrl: string;
  linkType: 'directory' | 'partner' | 'editorial' | 'association' | 'citation' | 'other';
  dateDiscovered: string;
  verificationStatus: 'verified_live' | 'pending_check' | 'not_found' | 'nofollow';
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GscQueryRow {
  query: string;
  page?: string;
  clicks: number;
  impressions: number;
  ctr: number; // percentage e.g. 3.45
  position: number;
}

export interface GscDailyRow {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscPageRow {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscSnapshotDoc {
  id: string;
  label: string;
  source: 'api' | 'csv';
  propertyUrl: string;
  country: string;
  dateStart: string;
  dateEnd: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  rowCount: number;
  queryRows: GscQueryRow[];
  pageRows: GscPageRow[];
  dailyRows: GscDailyRow[];
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function normalizeTargetPage(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '/';
  if (trimmed.startsWith('/') || trimmed.startsWith('https://')) {
    return clampStr(trimmed, 200);
  }
  return clampStr(`/${trimmed.replace(/^\/+/, '')}`, 200);
}

function normalizeHttpUrl(value: string, maxLen: number): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return clampStr(trimmed, maxLen);
  }
  return clampStr(`https://${trimmed.replace(/^\/+/, '')}`, maxLen);
}

function normalizeCountry(value: string): string {
  const cleaned = value.trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned.length >= 2 && cleaned.length <= 3) return cleaned;
  return 'PAK';
}

// ---------- Keywords CRUD ----------

export async function listTrackedKeywords(uid: string): Promise<TrackedKeywordDoc[]> {
  const db = getFirebaseDbInstance();
  try {
    const q = query(
      collection(db, 'trackedKeywords'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrackedKeywordDoc, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'trackedKeywords');
  }
}

export async function seedTrackedKeywordsBatch(
  uid: string,
  items: { keyword: string; category: KeywordCategory; targetPage: string; country: string; priority: PriorityLevel; notes: string }[]
): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    const batch = writeBatch(db);
    const colRef = collection(db, 'trackedKeywords');
    for (const item of items.slice(0, 50)) {
      const ref = doc(colRef);
      batch.set(ref, {
        keyword: clampStr(item.keyword, 120),
        category: item.category,
        targetPage: normalizeTargetPage(item.targetPage),
        country: normalizeCountry(item.country),
        priority: item.priority,
        notes: clampStr(item.notes, 500),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'trackedKeywords');
  }
}

export async function createTrackedKeyword(
  uid: string,
  input: {
    keyword: string;
    category: KeywordCategory;
    targetPage: string;
    country: string;
    priority: PriorityLevel;
    notes: string;
  }
): Promise<string> {
  const db = getFirebaseDbInstance();
  const keyword = clampStr(input.keyword, 120);
  if (keyword.length < 2) {
    throw new Error('Keyword must be at least 2 characters.');
  }
  try {
    const docRef = await addDoc(collection(db, 'trackedKeywords'), {
      keyword,
      category: input.category,
      targetPage: normalizeTargetPage(input.targetPage),
      country: normalizeCountry(input.country),
      priority: input.priority,
      notes: clampStr(input.notes, 500),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'trackedKeywords');
  }
}

export async function updateTrackedKeyword(
  id: string,
  input: {
    keyword: string;
    category: KeywordCategory;
    targetPage: string;
    country: string;
    priority: PriorityLevel;
    notes: string;
  }
): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await updateDoc(doc(db, 'trackedKeywords', id), {
      keyword: clampStr(input.keyword, 120),
      category: input.category,
      targetPage: normalizeTargetPage(input.targetPage),
      country: normalizeCountry(input.country),
      priority: input.priority,
      notes: clampStr(input.notes, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `trackedKeywords/${id}`);
  }
}

export async function removeTrackedKeyword(id: string): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await deleteDoc(doc(db, 'trackedKeywords', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `trackedKeywords/${id}`);
  }
}

// ---------- Competitor Audits CRUD ----------

export async function listCompetitorAudits(uid: string): Promise<CompetitorAuditDoc[]> {
  const db = getFirebaseDbInstance();
  try {
    const q = query(
      collection(db, 'competitorAudits'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CompetitorAuditDoc, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'competitorAudits');
  }
}

export async function saveCompetitorAudit(
  uid: string,
  input: Omit<CompetitorAuditDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const db = getFirebaseDbInstance();
  try {
    const docRef = await addDoc(collection(db, 'competitorAudits'), {
      url: normalizeHttpUrl(input.url, 300),
      domain: clampStr(input.domain || 'unknown', 150),
      companyName: clampStr(input.companyName || input.domain || 'Competitor', 120),
      title: clampStr(input.title, 250),
      metaDescription: clampStr(input.metaDescription, 400),
      h1Summary: clampStr(input.h1Summary, 500),
      headingsCount: Math.max(0, Math.min(5000, Math.round(input.headingsCount))),
      internalLinkCount: Math.max(0, Math.min(10000, Math.round(input.internalLinkCount))),
      wordCountEstimate: Math.max(0, Math.min(500000, Math.round(input.wordCountEstimate))),
      hasViewport: Boolean(input.hasViewport),
      hasSchema: Boolean(input.hasSchema),
      contentGaps: clampStr(input.contentGaps, 1000),
      fetchStatus: input.fetchStatus,
      notes: clampStr(input.notes, 1000),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'competitorAudits');
  }
}

export async function deleteCompetitorAudit(id: string): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await deleteDoc(doc(db, 'competitorAudits', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `competitorAudits/${id}`);
  }
}

// ---------- SEO Tasks CRUD ----------

export async function listSeoTasks(uid: string): Promise<SeoTaskDoc[]> {
  const db = getFirebaseDbInstance();
  try {
    const q = query(
      collection(db, 'seoTasks'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SeoTaskDoc, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seoTasks');
  }
}

export async function seedSeoTasksBatch(
  uid: string,
  tasks: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>[]
): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    const batch = writeBatch(db);
    const colRef = collection(db, 'seoTasks');
    for (const task of tasks.slice(0, 20)) {
      const ref = doc(colRef);
      batch.set(ref, {
        problem: clampStr(task.problem, 240),
        recommendedFix: clampStr(task.recommendedFix, 600),
        relevantPage: clampStr(task.relevantPage, 200),
        priority: task.priority,
        expectedBenefit: clampStr(task.expectedBenefit, 300),
        status: task.status,
        weekLabel: clampStr(task.weekLabel, 60),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seoTasks');
  }
}

export async function createSeoTask(
  uid: string,
  task: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const db = getFirebaseDbInstance();
  try {
    const ref = await addDoc(collection(db, 'seoTasks'), {
      problem: clampStr(task.problem, 240),
      recommendedFix: clampStr(task.recommendedFix, 600),
      relevantPage: clampStr(task.relevantPage, 200),
      priority: task.priority,
      expectedBenefit: clampStr(task.expectedBenefit, 300),
      status: task.status,
      weekLabel: clampStr(task.weekLabel, 60),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'seoTasks');
  }
}

export async function updateSeoTaskStatus(
  id: string,
  status: 'pending' | 'in_progress' | 'done'
): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await updateDoc(doc(db, 'seoTasks', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `seoTasks/${id}`);
  }
}

export async function deleteSeoTask(id: string): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await deleteDoc(doc(db, 'seoTasks', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `seoTasks/${id}`);
  }
}

// ---------- Backlinks CRUD ----------

export async function listBacklinks(uid: string): Promise<BacklinkDoc[]> {
  const db = getFirebaseDbInstance();
  try {
    const q = query(
      collection(db, 'backlinks'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BacklinkDoc, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'backlinks');
  }
}

export async function createBacklink(
  uid: string,
  input: Omit<BacklinkDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const db = getFirebaseDbInstance();
  try {
    const ref = await addDoc(collection(db, 'backlinks'), {
      referringSite: clampStr(input.referringSite, 150),
      sourceUrl: normalizeHttpUrl(input.sourceUrl, 350),
      destinationUrl: clampStr(input.destinationUrl || '/', 250),
      linkType: input.linkType,
      dateDiscovered: clampStr(input.dateDiscovered || new Date().toISOString().slice(0, 10), 30),
      verificationStatus: input.verificationStatus,
      notes: clampStr(input.notes, 500),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'backlinks');
  }
}

export async function updateBacklink(
  id: string,
  input: Omit<BacklinkDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await updateDoc(doc(db, 'backlinks', id), {
      referringSite: clampStr(input.referringSite, 150),
      sourceUrl: normalizeHttpUrl(input.sourceUrl, 350),
      destinationUrl: clampStr(input.destinationUrl || '/', 250),
      linkType: input.linkType,
      dateDiscovered: clampStr(input.dateDiscovered, 30),
      verificationStatus: input.verificationStatus,
      notes: clampStr(input.notes, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `backlinks/${id}`);
  }
}

export async function deleteBacklink(id: string): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await deleteDoc(doc(db, 'backlinks', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `backlinks/${id}`);
  }
}

// ---------- GSC Snapshots CRUD ----------

export async function listGscSnapshots(uid: string): Promise<GscSnapshotDoc[]> {
  const db = getFirebaseDbInstance();
  try {
    const q = query(
      collection(db, 'gscSnapshots'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GscSnapshotDoc, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'gscSnapshots');
  }
}

export async function saveGscSnapshot(
  uid: string,
  input: Omit<GscSnapshotDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const db = getFirebaseDbInstance();
  try {
    const ref = await addDoc(collection(db, 'gscSnapshots'), {
      label: clampStr(input.label, 120),
      source: input.source,
      propertyUrl: clampStr(input.propertyUrl, 200),
      country: clampStr(input.country || 'PAK', 16),
      dateStart: clampStr(input.dateStart, 30),
      dateEnd: clampStr(input.dateEnd, 30),
      clicks: Math.max(0, Number(input.clicks) || 0),
      impressions: Math.max(0, Number(input.impressions) || 0),
      ctr: Math.max(0, Math.min(100, Number(input.ctr) || 0)),
      position: Math.max(0, Number(input.position) || 0),
      rowCount: Math.max(0, Math.min(50000, Math.round(input.rowCount || 0))),
      queryRows: (input.queryRows || []).slice(0, 150),
      pageRows: (input.pageRows || []).slice(0, 50),
      dailyRows: (input.dailyRows || []).slice(0, 190),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'gscSnapshots');
  }
}

export async function deleteGscSnapshot(id: string): Promise<void> {
  const db = getFirebaseDbInstance();
  try {
    await deleteDoc(doc(db, 'gscSnapshots', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `gscSnapshots/${id}`);
  }
}
