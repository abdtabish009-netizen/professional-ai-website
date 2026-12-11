import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  FileSpreadsheet,
  Globe,
  Layers,
  LogOut,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { RouteSeoHead } from '../RouteSeoHead';
import {
  clearGscAccessToken,
  createBacklink,
  createSeoTask,
  createTrackedKeyword,
  deleteBacklink,
  deleteCompetitorAudit,
  deleteGscSnapshot,
  deleteSeoTask,
  getGscAccessToken,
  listBacklinks,
  listCompetitorAudits,
  listGscSnapshots,
  listSeoTasks,
  listTrackedKeywords,
  removeTrackedKeyword,
  saveCompetitorAudit,
  saveGscSnapshot,
  seedSeoTasksBatch,
  seedTrackedKeywordsBatch,
  signInWithGoogleSearchConsole,
  signOutSeoWorkspace,
  subscribeSeoAuth,
  testFirestoreConnection,
  updateSeoTaskStatus,
  updateTrackedKeyword,
  type BacklinkDoc,
  type CompetitorAuditDoc,
  type GscSnapshotDoc,
  type KeywordCategory,
  type PriorityLevel,
  type SeoTaskDoc,
  type TrackedKeywordDoc,
} from '../../lib/firebaseSeo';
import {
  INITIAL_WEEKLY_TASKS,
  MASTER_SEED_KEYWORDS,
} from '../../data/seoIntelligenceDefaults';
import { parseGoogleSearchConsoleCsv } from '../../utils/gscCsvParser';
import { SeoErrorBoundary } from '../seo/SeoErrorBoundary';
import {
  SeoOverviewPanel,
  type ActiveGscDataset,
  type DatePreset,
} from '../seo/SeoOverviewPanel';
import {
  buildEnrichedKeywordRows,
  SeoKeywordTrackerPanel,
} from '../seo/SeoKeywordTrackerPanel';
import { SeoCompetitorPanel } from '../seo/SeoCompetitorPanel';
import { SeoGapAndContentPanel } from '../seo/SeoGapAndContentPanel';
import {
  SeoTechnicalAndBacklinksPanel,
  type SiteAuditResponse,
} from '../seo/SeoTechnicalAndBacklinksPanel';
import { SeoWeeklyReportPanel } from '../seo/SeoWeeklyReportPanel';

type DashboardTab =
  | 'overview'
  | 'keywords'
  | 'competitors'
  | 'gaps'
  | 'technical'
  | 'weekly';

const EMPTY_DATASET: ActiveGscDataset = {
  source: 'none',
  label: 'Not Connected',
  propertyUrl: 'https://enviro-eng.vercel.app/',
  country: 'PAK',
  dateStart: '',
  dateEnd: '',
  prevDateStart: null,
  prevDateEnd: null,
  fetchedAt: null,
  queryRows: [],
  prevQueryMap: {},
  pageRows: [],
  dailyRows: [],
  prevDailyRows: [],
  warnings: [],
};

function formatIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function computePresetDates(
  preset: DatePreset,
  customStart: string,
  customEnd: string
): { startDate: string; endDate: string; prevStartDate: string; prevEndDate: string } {
  const end =
    preset === 'custom' && customEnd
      ? new Date(`${customEnd}T00:00:00Z`)
      : new Date(Date.now() - 2 * 86400 * 1000); // GSC data usually lags ~2 days

  const days =
    preset === '7d' ? 7 : preset === '28d' ? 28 : preset === '3m' ? 90 : preset === '6m' ? 180 : 28;

  const start =
    preset === 'custom' && customStart
      ? new Date(`${customStart}T00:00:00Z`)
      : new Date(end.getTime() - (days - 1) * 86400 * 1000);

  const spanMs = Math.max(86400 * 1000, end.getTime() - start.getTime() + 86400 * 1000);
  const prevEnd = new Date(start.getTime() - 86400 * 1000);
  const prevStart = new Date(prevEnd.getTime() - spanMs + 86400 * 1000);

  return {
    startDate: formatIsoDate(start),
    endDate: formatIsoDate(end),
    prevStartDate: formatIsoDate(prevStart),
    prevEndDate: formatIsoDate(prevEnd),
  };
}

function SeoWorkspaceInner() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [gscToken, setGscToken] = useState<string | null>(null);

  const [sites, setSites] = useState<{ siteUrl: string; permissionLevel: string }[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('https://enviro-eng.vercel.app/');
  const [countryFilter, setCountryFilter] = useState<'pak' | 'ALL'>('pak');
  const [datePreset, setDatePreset] = useState<DatePreset>('28d');
  const [customStart, setCustomStart] = useState<string>(() =>
    formatIsoDate(new Date(Date.now() - 30 * 86400 * 1000))
  );
  const [customEnd, setCustomEnd] = useState<string>(() =>
    formatIsoDate(new Date(Date.now() - 2 * 86400 * 1000))
  );
  const [queryFilter, setQueryFilter] = useState('');
  const [pageFilter, setPageFilter] = useState('');

  const [gscLoading, setGscLoading] = useState(false);
  const [gscError, setGscError] = useState<string | null>(null);
  const [dataset, setDataset] = useState<ActiveGscDataset>(EMPTY_DATASET);

  // Firestore Collections State
  const [keywords, setKeywords] = useState<TrackedKeywordDoc[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorAuditDoc[]>([]);
  const [tasks, setTasks] = useState<SeoTaskDoc[]>([]);
  const [backlinks, setBacklinks] = useState<BacklinkDoc[]>([]);
  const [snapshots, setSnapshots] = useState<GscSnapshotDoc[]>([]);

  // Technical Audit State
  const [auditData, setAuditData] = useState<SiteAuditResponse | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  // Boot Firestore connection check & auth listener
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = subscribeSeoAuth((u) => {
      setUser(u);
      setGscToken(u ? getGscAccessToken() : null);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadWorkspaceCollections = useCallback(async (uid: string) => {
    const [kw, comp, tsk, bl, snap] = await Promise.all([
      listTrackedKeywords(uid),
      listCompetitorAudits(uid),
      listSeoTasks(uid),
      listBacklinks(uid),
      listGscSnapshots(uid),
    ]);
    setKeywords(kw);
    setCompetitors(comp);
    setTasks(tsk);
    setBacklinks(bl);
    setSnapshots(snap);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setKeywords([]);
      setCompetitors([]);
      setTasks([]);
      setBacklinks([]);
      setSnapshots([]);
      return;
    }
    void loadWorkspaceCollections(user.uid);
  }, [authReady, user, loadWorkspaceCollections]);

  const fetchGscSites = useCallback(async (token: string) => {
    const res = await fetch('/api/seo/gsc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'sites' }),
    });
    const json = (await res.json()) as {
      status: string;
      message?: string;
      sites?: { siteUrl: string; permissionLevel: string }[];
    };
    if (!res.ok) {
      if (res.status === 401) {
        clearGscAccessToken();
        setGscToken(null);
      }
      throw new Error(json.message || 'Unable to list Google Search Console properties.');
    }
    const list = json.sites || [];
    setSites(list);
    const preferred =
      list.find((s) => s.siteUrl.includes('enviro-eng.vercel.app')) || list[0];
    if (preferred) {
      setSelectedSite(preferred.siteUrl);
      return preferred.siteUrl;
    }
    return '';
  }, []);

  const fetchGscAnalytics = useCallback(
    async (tokenOverride?: string, siteOverride?: string) => {
      const token = tokenOverride || gscToken || getGscAccessToken();
      const targetSite = siteOverride || selectedSite;
      if (!token) {
        setGscError('Sign in with Google Search Console first to acquire an OAuth session token.');
        return;
      }
      if (!targetSite) {
        setGscError('No verified Google Search Console property selected.');
        return;
      }

      setGscLoading(true);
      setGscError(null);
      try {
        const range = computePresetDates(datePreset, customStart, customEnd);
        const res = await fetch('/api/seo/gsc', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: 'query',
            siteUrl: targetSite,
            startDate: range.startDate,
            endDate: range.endDate,
            prevStartDate: range.prevStartDate,
            prevEndDate: range.prevEndDate,
            country: countryFilter,
            queryFilter,
            pageFilter,
          }),
        });
        const json = (await res.json()) as {
          status: string;
          message?: string;
          fetchedAt?: string;
          queryPageRows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
          dailyRows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
          prevQueryRows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
          prevDailyRows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
        };

        if (!res.ok) {
          if (res.status === 401) {
            clearGscAccessToken();
            setGscToken(null);
          }
          setGscError(json.message || 'Search Console API request failed.');
          return;
        }

        const mappedQueries = (json.queryPageRows || []).map((r) => ({
          query: r.keys?.[0] || '',
          page: r.keys?.[1] || '',
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
          position: Number((r.position || 0).toFixed(2)),
        }));

        const pageAgg = new Map<
          string,
          { clicks: number; impressions: number; posSum: number; posWeight: number }
        >();
        for (const q of mappedQueries) {
          if (!q.page) continue;
          const prev = pageAgg.get(q.page) || {
            clicks: 0,
            impressions: 0,
            posSum: 0,
            posWeight: 0,
          };
          prev.clicks += q.clicks;
          prev.impressions += q.impressions;
          const w = q.impressions > 0 ? q.impressions : 1;
          prev.posSum += q.position * w;
          prev.posWeight += w;
          pageAgg.set(q.page, prev);
        }

        const mappedPages = Array.from(pageAgg.entries())
          .map(([page, v]) => ({
            page,
            clicks: v.clicks,
            impressions: v.impressions,
            ctr: v.impressions > 0 ? Number(((v.clicks / v.impressions) * 100).toFixed(2)) : 0,
            position: v.posWeight > 0 ? Number((v.posSum / v.posWeight).toFixed(2)) : 0,
          }))
          .sort((a, b) => b.impressions - a.impressions);

        const mappedDaily = (json.dailyRows || []).map((r) => ({
          date: r.keys?.[0] || '',
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
          position: Number((r.position || 0).toFixed(2)),
        }));

        const mappedPrevDaily = (json.prevDailyRows || []).map((r) => ({
          date: r.keys?.[0] || '',
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
          position: Number((r.position || 0).toFixed(2)),
        }));

        const prevQueryMap: ActiveGscDataset['prevQueryMap'] = {};
        for (const pr of json.prevQueryRows || []) {
          const q = (pr.keys?.[0] || '').trim().toLowerCase();
          if (q) {
            prevQueryMap[q] = {
              clicks: Number(pr.clicks || 0),
              impressions: Number(pr.impressions || 0),
              ctr: Number(((pr.ctr || 0) * 100).toFixed(2)),
              position: Number((pr.position || 0).toFixed(2)),
            };
          }
        }

        const warnings: string[] = [];
        if (mappedQueries.length === 0 && mappedDaily.length === 0) {
          warnings.push(
            `Google Search Console returned 0 rows for ${targetSite} (${
              countryFilter === 'pak' ? 'Pakistan' : 'All Countries'
            }) between ${range.startDate} and ${range.endDate}. Verify property URL and search history.`
          );
        }

        setDataset({
          source: 'api',
          label: `${targetSite} (${range.startDate} → ${range.endDate})`,
          propertyUrl: targetSite,
          country: countryFilter === 'pak' ? 'PAK' : 'ALL',
          dateStart: range.startDate,
          dateEnd: range.endDate,
          prevDateStart: range.prevStartDate,
          prevDateEnd: range.prevEndDate,
          fetchedAt: json.fetchedAt || new Date().toISOString(),
          queryRows: mappedQueries,
          prevQueryMap,
          pageRows: mappedPages,
          dailyRows: mappedDaily,
          prevDailyRows: mappedPrevDaily,
          warnings,
        });
      } catch (err) {
        setGscError(err instanceof Error ? err.message : 'Unable to fetch Search Console data.');
      } finally {
        setGscLoading(false);
      }
    },
    [gscToken, selectedSite, datePreset, customStart, customEnd, countryFilter, queryFilter, pageFilter]
  );

  const handleGoogleConnect = async () => {
    setGscLoading(true);
    setGscError(null);
    try {
      const { accessToken } = await signInWithGoogleSearchConsole();
      setGscToken(accessToken);
      if (accessToken) {
        const site = await fetchGscSites(accessToken);
        if (site) {
          await fetchGscAnalytics(accessToken, site);
        } else {
          setGscError(
            'Signed in cleanly, but no verified Google Search Console property was returned for this Google account.'
          );
        }
      }
    } catch (err) {
      setGscError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setGscLoading(false);
    }
  };

  const handleUploadCsv = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setGscError(null);
    try {
      const text = await file.text();
      const parsed = parseGoogleSearchConsoleCsv(text);
      const dates = parsed.dailyRows.map((d) => d.date).filter(Boolean);
      const inferredStart =
        dates[0] ||
        dataset.dateStart ||
        computePresetDates(datePreset, customStart, customEnd).startDate;
      const inferredEnd =
        dates[dates.length - 1] ||
        dataset.dateEnd ||
        computePresetDates(datePreset, customStart, customEnd).endDate;

      setDataset((prev) => ({
        source: 'csv',
        label: `CSV Import: ${file.name}`,
        propertyUrl: prev.propertyUrl || 'https://enviro-eng.vercel.app/',
        country: countryFilter === 'pak' ? 'PAK' : 'ALL',
        dateStart: inferredStart,
        dateEnd: inferredEnd,
        prevDateStart: null,
        prevDateEnd: null,
        fetchedAt: new Date().toISOString(),
        queryRows: parsed.queryRows.length > 0 ? parsed.queryRows : prev.queryRows,
        prevQueryMap: {},
        pageRows: parsed.pageRows.length > 0 ? parsed.pageRows : prev.pageRows,
        dailyRows: parsed.dailyRows.length > 0 ? parsed.dailyRows : prev.dailyRows,
        prevDailyRows: [],
        warnings: parsed.warnings,
      }));
    } catch (err) {
      setGscError(err instanceof Error ? err.message : 'Failed to parse uploaded CSV.');
    }
  };

  const handleSaveSnapshot = async () => {
    if (!user || dataset.source === 'none') return;
    const baseRows =
      dataset.dailyRows.length > 0
        ? dataset.dailyRows
        : dataset.pageRows.length > 0
          ? dataset.pageRows
          : dataset.queryRows;

    const clicks = baseRows.reduce((s, r) => s + r.clicks, 0);
    const impressions = baseRows.reduce((s, r) => s + r.impressions, 0);
    const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
    let pw = 0;
    let ps = 0;
    for (const r of baseRows) {
      if (r.position > 0) {
        const w = r.impressions > 0 ? r.impressions : 1;
        ps += r.position * w;
        pw += w;
      }
    }
    const position = pw > 0 ? Number((ps / pw).toFixed(2)) : 0;

    await saveGscSnapshot(user.uid, {
      label: dataset.label || `Snapshot ${new Date().toISOString().slice(0, 10)}`,
      source: dataset.source === 'api' ? 'api' : 'csv',
      propertyUrl: dataset.propertyUrl,
      country: dataset.country,
      dateStart: dataset.dateStart || new Date().toISOString().slice(0, 10),
      dateEnd: dataset.dateEnd || new Date().toISOString().slice(0, 10),
      clicks,
      impressions,
      ctr,
      position,
      rowCount: dataset.queryRows.length + dataset.pageRows.length + dataset.dailyRows.length,
      queryRows: dataset.queryRows.slice(0, 150),
      pageRows: dataset.pageRows.slice(0, 50),
      dailyRows: dataset.dailyRows.slice(0, 190),
    });
    await loadWorkspaceCollections(user.uid);
  };

  const handleLoadSnapshot = (snap: GscSnapshotDoc) => {
    setDataset({
      source: 'snapshot',
      label: snap.label,
      propertyUrl: snap.propertyUrl,
      country: snap.country,
      dateStart: snap.dateStart,
      dateEnd: snap.dateEnd,
      prevDateStart: null,
      prevDateEnd: null,
      fetchedAt: snap.dateEnd,
      queryRows: snap.queryRows || [],
      prevQueryMap: {},
      pageRows: snap.pageRows || [],
      dailyRows: snap.dailyRows || [],
      prevDailyRows: [],
      warnings: [],
    });
  };

  const handleRunTechnicalAudit = async (checkLive: boolean) => {
    setAuditLoading(true);
    try {
      const res = await fetch('/api/seo/audit-site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkLive }),
      });
      const json = (await res.json()) as SiteAuditResponse;
      if (res.ok) {
        setAuditData(json);
      }
    } finally {
      setAuditLoading(false);
    }
  };

  const effectiveKeywordsForCount = useMemo(() => {
    if (keywords.length > 0) return keywords;
    return MASTER_SEED_KEYWORDS.map((item, idx) => ({
      id: `preview-${idx}`,
      ...item,
      ownerId: 'preview',
    }));
  }, [keywords]);

  const keywordVisibilityCount = useMemo(() => {
    const rows = buildEnrichedKeywordRows(effectiveKeywordsForCount, dataset);
    return rows.filter((r) => (r.impressions ?? 0) > 0).length;
  }, [effectiveKeywordsForCount, dataset]);

  // CRUD handlers
  const handleSeedKeywords = async () => {
    if (!user) return;
    await seedTrackedKeywordsBatch(user.uid, MASTER_SEED_KEYWORDS);
    await loadWorkspaceCollections(user.uid);
  };

  const handleAddKeyword = async (input: {
    keyword: string;
    category: KeywordCategory;
    targetPage: string;
    country: string;
    priority: PriorityLevel;
    notes: string;
  }) => {
    if (!user) return;
    await createTrackedKeyword(user.uid, input);
    await loadWorkspaceCollections(user.uid);
  };

  const handleUpdateKeyword = async (
    id: string,
    input: {
      keyword: string;
      category: KeywordCategory;
      targetPage: string;
      country: string;
      priority: PriorityLevel;
      notes: string;
    }
  ) => {
    if (!user) return;
    await updateTrackedKeyword(id, input);
    await loadWorkspaceCollections(user.uid);
  };

  const handleDeleteKeyword = async (id: string) => {
    if (!user) return;
    await removeTrackedKeyword(id);
    await loadWorkspaceCollections(user.uid);
  };

  const handleSaveCompetitor = async (
    input: Omit<CompetitorAuditDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) return;
    await saveCompetitorAudit(user.uid, input);
    await loadWorkspaceCollections(user.uid);
  };

  const handleDeleteCompetitor = async (id: string) => {
    if (!user) return;
    await deleteCompetitorAudit(id);
    await loadWorkspaceCollections(user.uid);
  };

  const handleSeedTasks = async () => {
    if (!user) return;
    await seedSeoTasksBatch(
      user.uid,
      INITIAL_WEEKLY_TASKS.map((t) => ({ ...t, status: 'pending' as const }))
    );
    await loadWorkspaceCollections(user.uid);
  };

  const handleCreateTask = async (
    task: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) return;
    await createSeoTask(user.uid, task);
    await loadWorkspaceCollections(user.uid);
  };

  const handleUpdateTaskStatus = async (id: string, status: SeoTaskDoc['status']) => {
    if (!user) return;
    await updateSeoTaskStatus(id, status);
    await loadWorkspaceCollections(user.uid);
  };

  const handleDeleteTask = async (id: string) => {
    if (!user) return;
    await deleteSeoTask(id);
    await loadWorkspaceCollections(user.uid);
  };

  const handleCreateBacklink = async (
    input: Omit<BacklinkDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) return;
    await createBacklink(user.uid, input);
    await loadWorkspaceCollections(user.uid);
  };

  const handleDeleteBacklink = async (id: string) => {
    if (!user) return;
    await deleteBacklink(id);
    await loadWorkspaceCollections(user.uid);
  };

  const handleDeleteSnapshot = async (id: string) => {
    if (!user) return;
    await deleteGscSnapshot(id);
    await loadWorkspaceCollections(user.uid);
  };

  const tabs: { id: DashboardTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview & GSC', icon: BarChart3 },
    { id: 'keywords', label: 'Keyword Tracker', icon: Search },
    { id: 'competitors', label: 'Competitors', icon: Globe },
    { id: 'gaps', label: 'Gaps & Content', icon: Layers },
    { id: 'technical', label: 'Technical & Backlinks', icon: Wrench },
    { id: 'weekly', label: 'Weekly Report & Export', icon: FileSpreadsheet },
  ];

  return (
    <div className="bg-[#F4F7F8] min-h-screen pt-20 pb-20">
      {/* Branded Dark-Teal/Green Workspace Header */}
      <section className="bg-[#102B3F] text-white border-b border-white/10 print:bg-white print:text-[#102B3F] print:border-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#7DD3FC] print:text-[#176B87]">
                <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ENVIRO ENGINEERS · Pakistan Search Visibility System</span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                SEO Ranking Intelligence Dashboard
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 print:text-[#516270]">
                Organic keyword visibility, Google Search Console telemetry, technical site health,
                and Pakistan competitor comparison for{' '}
                <span className="font-mono-tech text-[#7DD3FC] print:text-[#176B87]">
                  https://enviro-eng.vercel.app/
                </span>
              </p>
            </div>

            {user && (
              <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 print:hidden">
                <div className="text-right">
                  <p className="text-xs font-semibold text-white flex items-center gap-1.5 justify-end">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{user.displayName || 'Workspace Admin'}</span>
                  </p>
                  <p className="text-[11px] font-mono-tech text-slate-300">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutSeoWorkspace()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Sub-navigation Tabs */}
          <nav
            aria-label="SEO Intelligence Sections"
            className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 print:hidden"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#236B50] text-white shadow-xs'
                      : 'bg-white/5 hover:bg-white/15 text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'overview' && (
          <SeoOverviewPanel
            user={user}
            hasGscToken={Boolean(gscToken)}
            sites={sites}
            selectedSite={selectedSite}
            onSelectSite={setSelectedSite}
            countryFilter={countryFilter}
            onChangeCountryFilter={setCountryFilter}
            datePreset={datePreset}
            onChangeDatePreset={setDatePreset}
            customStart={customStart}
            customEnd={customEnd}
            onChangeCustomStart={setCustomStart}
            onChangeCustomEnd={setCustomEnd}
            queryFilter={queryFilter}
            onChangeQueryFilter={setQueryFilter}
            pageFilter={pageFilter}
            onChangePageFilter={setPageFilter}
            onGoogleConnect={handleGoogleConnect}
            onRefreshGsc={() => void fetchGscAnalytics()}
            onUploadCsv={(e) => void handleUploadCsv(e)}
            onSaveSnapshot={() => void handleSaveSnapshot()}
            snapshots={snapshots}
            onLoadSnapshot={handleLoadSnapshot}
            onDeleteSnapshot={(id) => void handleDeleteSnapshot(id)}
            gscLoading={gscLoading}
            gscError={gscError}
            dataset={dataset}
            keywords={effectiveKeywordsForCount}
            keywordVisibilityCount={keywordVisibilityCount}
          />
        )}

        {activeTab === 'keywords' && (
          <SeoKeywordTrackerPanel
            isAuthenticated={Boolean(user)}
            keywords={keywords}
            dataset={dataset}
            onSeedMasterKeywords={handleSeedKeywords}
            onAddKeyword={handleAddKeyword}
            onUpdateKeyword={handleUpdateKeyword}
            onDeleteKeyword={handleDeleteKeyword}
          />
        )}

        {activeTab === 'competitors' && (
          <SeoCompetitorPanel
            isAuthenticated={Boolean(user)}
            competitors={competitors}
            onSaveCompetitor={handleSaveCompetitor}
            onDeleteCompetitor={handleDeleteCompetitor}
          />
        )}

        {activeTab === 'gaps' && (
          <SeoGapAndContentPanel
            isAuthenticated={Boolean(user)}
            dataset={dataset}
            onAddTask={handleCreateTask}
          />
        )}

        {activeTab === 'technical' && (
          <SeoTechnicalAndBacklinksPanel
            isAuthenticated={Boolean(user)}
            auditData={auditData}
            auditLoading={auditLoading}
            onRunAudit={handleRunTechnicalAudit}
            backlinks={backlinks}
            onCreateBacklink={handleCreateBacklink}
            onDeleteBacklink={handleDeleteBacklink}
            onAddTask={handleCreateTask}
          />
        )}

        {activeTab === 'weekly' && (
          <SeoWeeklyReportPanel
            isAuthenticated={Boolean(user)}
            dataset={dataset}
            keywords={effectiveKeywordsForCount}
            competitors={competitors}
            tasks={tasks}
            backlinks={backlinks}
            auditData={auditData}
            onSeedTasks={handleSeedTasks}
            onCreateTask={handleCreateTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={handleDeleteTask}
          />
        )}
      </div>
    </div>
  );
}

export default function SeoIntelligencePage() {
  return (
    <>
      <RouteSeoHead
        title="SEO Ranking Intelligence System | ENVIRO ENGINEERS"
        description="Internal SEO monitoring, Google Search Console visibility tracking, keyword gap analysis, and technical SEO auditing for ENVIRO ENGINEERS Pakistan."
        path="/seo-intelligence"
        robots="noindex, nofollow"
      />
      <SeoErrorBoundary>
        <SeoWorkspaceInner />
      </SeoErrorBoundary>
    </>
  );
}
