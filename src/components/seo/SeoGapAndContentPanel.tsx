import { useMemo, useState } from 'react';
import { CheckCircle2, FileText, Layers, Plus, Sparkles } from 'lucide-react';
import {
  CONTENT_RECOMMENDATIONS,
  PAKISTAN_KEYWORD_GAPS,
  type KeywordGapRecommendation,
} from '../../data/seoIntelligenceDefaults';
import type { PriorityLevel, SeoTaskDoc } from '../../lib/firebaseSeo';
import type { ActiveGscDataset } from './SeoOverviewPanel';

interface SeoGapAndContentPanelProps {
  isAuthenticated: boolean;
  dataset: ActiveGscDataset;
  onAddTask: (
    task: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
}

const PRIORITY_STYLE: Record<PriorityLevel, string> = {
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function SeoGapAndContentPanel({
  isAuthenticated,
  dataset,
  onAddTask,
}: SeoGapAndContentPanelProps) {
  const [addedGapIds, setAddedGapIds] = useState<string[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string>(
    CONTENT_RECOMMENDATIONS[0]?.id || ''
  );

  // Real GSC opportunity detector: queries with >= 25 impressions and CTR < 2.5% or position 8..25
  const liveQueryOpportunities = useMemo(() => {
    if (dataset.source === 'none' || dataset.queryRows.length === 0) return [];
    return dataset.queryRows
      .filter((r) => r.impressions >= 20 && (r.ctr < 2.5 || (r.position >= 7 && r.position <= 25)))
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 6);
  }, [dataset]);

  const handleQueueGapTask = async (gap: KeywordGapRecommendation) => {
    if (!isAuthenticated) return;
    await onAddTask({
      problem: `Keyword gap opportunity: ${gap.keywordTheme}`,
      recommendedFix: gap.missingContent,
      relevantPage: gap.targetPage,
      priority: gap.priority,
      expectedBenefit: `Improve organic CTR & relevance for "${gap.keywordTheme}" without cannibalizing sibling pages.`,
      status: 'pending',
      weekLabel: 'Content & Gap Queue',
    });
    setAddedGapIds((prev) => [...prev, gap.id]);
  };

  const activeArticle =
    CONTENT_RECOMMENDATIONS.find((c) => c.id === selectedContentId) ||
    CONTENT_RECOMMENDATIONS[0];

  return (
    <div className="space-y-8">
      {/* Keyword Gap Analysis Matrix */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#102B3F]">
            Pakistan Keyword Gap &amp; Anti-Cannibalization Map
          </h2>
          <p className="text-xs text-[#516270]">
            Structured content upgrades mapped to existing ENVIRO ENGINEERS URLs to avoid competing
            with sibling pages.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {PAKISTAN_KEYWORD_GAPS.map((gap) => {
            const queued = addedGapIds.includes(gap.id);
            return (
              <div
                key={gap.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                          PRIORITY_STYLE[gap.priority]
                        }`}
                      >
                        {gap.priority} priority
                      </span>
                      <h3 className="mt-1.5 font-display text-sm font-bold text-[#102B3F]">
                        {gap.keywordTheme}
                      </h3>
                      <p className="font-mono-tech text-[11px] text-[#176B87]">{gap.targetPage}</p>
                    </div>

                    {isAuthenticated && (
                      <button
                        type="button"
                        disabled={queued}
                        onClick={() => handleQueueGapTask(gap)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-[11px] font-semibold cursor-pointer disabled:bg-emerald-700 shrink-0"
                      >
                        {queued ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Queued</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Task</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-[#516270] leading-relaxed">{gap.missingContent}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                      <p className="font-semibold text-[#102B3F] mb-1">Suggested Headings</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#516270]">
                        {gap.suggestedHeadings.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                      <p className="font-semibold text-[#102B3F] mb-1">Related Questions (FAQs)</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#516270]">
                        {gap.relatedQuestions.map((q) => (
                          <li key={q}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="text-[11px] space-y-1 pt-1">
                    <p className="text-[#102B3F]">
                      <strong>Suggested Title:</strong>{' '}
                      <span className="text-[#516270]">{gap.suggestedTitle}</span>
                    </p>
                    <p className="text-[#102B3F]">
                      <strong>Meta Description:</strong>{' '}
                      <span className="text-[#516270]">{gap.suggestedMetaDescription}</span>
                    </p>
                    <p className="text-[#102B3F]">
                      <strong>Internal Links:</strong>{' '}
                      <span className="font-mono-tech text-[#176B87]">
                        {gap.internalLinks.join(' · ')}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-[#236B50] font-medium flex items-start gap-1.5">
                  <Layers className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{gap.antiCannibalizationNote}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEO Content Recommendation Engine */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#102B3F]">
              SEO Content Recommendation Engine
            </h2>
            <p className="text-xs text-[#516270]">
              Practical engineering briefs grounded in Pakistan containment projects. Any unverified
              technical tolerances or stocked dimensions are explicitly flagged for confirmation.
            </p>
          </div>
        </div>

        {/* Live GSC Query Opportunities (if GSC/CSV loaded) */}
        {liveQueryOpportunities.length > 0 && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#236B50]">
              <Sparkles className="w-4 h-4" />
              <span>Detected from Loaded Search Console Data (High Impressions / CTR or Page-2 Opportunities)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {liveQueryOpportunities.map((q) => (
                <div key={`${q.query}-${q.page || ''}`} className="bg-white rounded-lg border border-emerald-200 p-3">
                  <p className="font-semibold text-[#102B3F]">{q.query}</p>
                  <p className="font-mono-tech text-[11px] text-[#516270] mt-0.5">
                    {q.impressions} impr · {q.clicks} clicks · {q.ctr.toFixed(2)}% CTR · Pos{' '}
                    {q.position.toFixed(1)}
                  </p>
                  {q.page && (
                    <p className="font-mono-tech text-[10px] text-[#176B87] truncate mt-1">
                      {q.page}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2">
            {CONTENT_RECOMMENDATIONS.map((item) => {
              const active = item.id === activeArticle?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedContentId(item.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#176B87] bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <FileText
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        active ? 'text-[#176B87]' : 'text-slate-400'
                      }`}
                    />
                    <div>
                      <p className="font-display text-xs font-bold text-[#102B3F]">{item.title}</p>
                      <p className="font-mono-tech text-[11px] text-[#516270] mt-0.5">
                        {item.primaryKeyword} → {item.targetSlug}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {activeArticle && (
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-4">
              <div>
                <span className="font-mono-tech text-[11px] text-[#176B87] font-semibold">
                  Target Route: {activeArticle.targetSlug}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-[#102B3F]">
                  {activeArticle.title}
                </h3>
                <p className="mt-1 text-xs text-[#516270]">
                  <strong>Audience:</strong> {activeArticle.targetAudience}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#102B3F] mb-2">Recommended Section Outline</p>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-[#516270]">
                  {activeArticle.suggestedOutline.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
                <p className="text-xs font-bold text-amber-900">
                  Requires ENVIRO ENGINEERS Technical Confirmation Before Publishing
                </p>
                <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-amber-800">
                  {activeArticle.companyVerificationRequired.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
