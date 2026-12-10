'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SAMPLE_CLIENT_REQUEST } from '@/lib/ai/demoFallback';
import type {
  ActiveHighlight,
  AuditItem,
  ClarificationQuestion,
  DeliverableItem,
  DraftBrief,
  NormalizedAnalysisResult,
  VagueTermFinding,
} from '@/lib/types';
import { AnalysisPanel } from '@/components/AnalysisPanel';
import { Header } from '@/components/Header';
import { LandingSection } from '@/components/LandingSection';
import { PrivacyNotice } from '@/components/PrivacyNotice';
import { SourceEditor } from '@/components/SourceEditor';

const LOCAL_DRAFT_STORAGE_KEY = 'briefready_optin_local_draft_v1';

interface SavedDraftPayload {
  sourceText: string;
  analysisResult: NormalizedAnalysisResult | null;
  savedAt: string;
}

export function Workspace() {
  const workspaceRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [sourceText, setSourceText] = useState('');
  const [analysisResult, setAnalysisResult] =
    useState<NormalizedAnalysisResult | null>(null);
  const [originalSnapshot, setOriginalSnapshot] =
    useState<NormalizedAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const [activeHighlight, setActiveHighlight] =
    useState<ActiveHighlight | null>(null);

  const [providerStatus, setProviderStatus] = useState<{
    loaded: boolean;
    providerConfigured: boolean;
    model: string | null;
  }>({
    loaded: false,
    providerConfigured: false,
    model: null,
  });

  const [hasSavedLocalDraft, setHasSavedLocalDraft] = useState(false);
  const [pendingSavedDraft, setPendingSavedDraft] =
    useState<SavedDraftPayload | null>(null);
  const [localDraftNotice, setLocalDraftNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/health', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setProviderStatus({
            loaded: true,
            providerConfigured: Boolean(data.providerConfigured),
            model: typeof data.model === 'string' ? data.model : null,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProviderStatus({
            loaded: true,
            providerConfigured: false,
            model: null,
          });
        }
      });

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const stored = window.localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as SavedDraftPayload;
          if (parsed && typeof parsed.sourceText === 'string') {
            setHasSavedLocalDraft(true);
            setPendingSavedDraft(parsed);
          }
        }
      } catch {
        // Ignore storage access restrictions
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToWorkspaceAndFocus = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 150);
  };

  const handleLoadSample = () => {
    setSourceText(SAMPLE_CLIENT_REQUEST);
    setErrorState(null);
    setActiveHighlight(null);
    scrollToWorkspaceAndFocus();
  };

  const handleClearWorkspace = () => {
    setSourceText('');
    setAnalysisResult(null);
    setOriginalSnapshot(null);
    setErrorState(null);
    setActiveHighlight(null);
    setLocalDraftNotice(null);
  };

  const handleAnalyze = async () => {
    if (isAnalyzing || sourceText.trim().length === 0) {
      return;
    }

    setIsAnalyzing(true);
    setErrorState(null);
    setActiveHighlight(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sourceText,
          mode: 'auto',
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok: true; result: NormalizedAnalysisResult }
        | { ok: false; error?: { code?: string; message?: string } }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        const errorMessage =
          payload && !payload.ok && payload.error?.message
            ? payload.error.message
            : `Request failed with status ${response.status}. Please retry.`;
        const errorCode =
          payload && !payload.ok ? payload.error?.code : undefined;

        setErrorState({
          message: errorMessage,
          code: errorCode,
        });
        return;
      }

      setAnalysisResult(payload.result);
      setOriginalSnapshot(structuredClone(payload.result));
    } catch {
      setErrorState({
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the BriefReady analysis server. Check your connection and retry.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInspectAuditItem = (item: AuditItem) => {
    if (!item.evidence) return;
    setActiveHighlight({
      id: item.itemId,
      label: `${item.itemId} (${item.status})`,
      quote: item.evidence.quote,
      status: item.status,
      occurrences: item.evidence.occurrences,
      activeOccurrenceIndex: 0,
    });
  };

  const handleInspectVagueTerm = (finding: VagueTermFinding) => {
    setActiveHighlight({
      id: finding.id,
      label: `Vague term: "${finding.term}"`,
      quote: finding.term,
      status: 'vague',
      occurrences: finding.occurrences,
      activeOccurrenceIndex: 0,
    });
  };

  const handleSelectOccurrence = (index: number) => {
    setActiveHighlight((prev) =>
      prev ? { ...prev, activeOccurrenceIndex: index } : null
    );
  };

  const handleChangeBrief = (nextBrief: DraftBrief) => {
    setAnalysisResult((prev) =>
      prev ? { ...prev, draftBrief: nextBrief } : null
    );
  };

  const handleResetBrief = () => {
    if (!originalSnapshot) return;
    setAnalysisResult((prev) =>
      prev
        ? {
            ...prev,
            draftBrief: structuredClone(originalSnapshot.draftBrief),
          }
        : null
    );
  };

  const handleChangeDeliverables = (nextDeliverables: DeliverableItem[]) => {
    setAnalysisResult((prev) =>
      prev ? { ...prev, deliverables: nextDeliverables } : null
    );
  };

  const handleResetDeliverables = () => {
    if (!originalSnapshot) return;
    setAnalysisResult((prev) =>
      prev
        ? {
            ...prev,
            deliverables: structuredClone(originalSnapshot.deliverables),
          }
        : null
    );
  };

  const handleChangeQuestions = (nextQuestions: ClarificationQuestion[]) => {
    setAnalysisResult((prev) =>
      prev
        ? {
            ...prev,
            clarificationQuestions: nextQuestions,
          }
        : null
    );
  };

  const handleSaveLocalDraft = () => {
    try {
      const payload: SavedDraftPayload = {
        sourceText,
        analysisResult,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(
        LOCAL_DRAFT_STORAGE_KEY,
        JSON.stringify(payload)
      );
      setHasSavedLocalDraft(true);
      setPendingSavedDraft(null);
      setLocalDraftNotice(
        'Saved draft to this browser only. Click "Delete Saved Draft" anytime to remove it.'
      );
    } catch {
      setLocalDraftNotice('Unable to save local draft in browser storage.');
    }
  };

  const handleDeleteLocalDraft = () => {
    try {
      window.localStorage.removeItem(LOCAL_DRAFT_STORAGE_KEY);
      setHasSavedLocalDraft(false);
      setPendingSavedDraft(null);
      setLocalDraftNotice('Deleted locally saved draft from this device.');
    } catch {
      setLocalDraftNotice('Unable to remove local draft from browser storage.');
    }
  };

  const handleRestoreSavedDraft = () => {
    if (!pendingSavedDraft) return;
    setSourceText(pendingSavedDraft.sourceText);
    setAnalysisResult(pendingSavedDraft.analysisResult);
    setOriginalSnapshot(
      pendingSavedDraft.analysisResult
        ? structuredClone(pendingSavedDraft.analysisResult)
        : null
    );
    setPendingSavedDraft(null);
    setLocalDraftNotice('Restored your previously saved local draft.');
  };

  const hasWorkspaceContent =
    sourceText.length > 0 || analysisResult !== null || errorState !== null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        providerStatus={providerStatus}
        onResetWorkspace={handleClearWorkspace}
        hasWorkspaceContent={hasWorkspaceContent}
      />

      <main className="flex-1">
        <LandingSection
          onStartBrief={scrollToWorkspaceAndFocus}
          onTrySample={handleLoadSample}
        />

        <section
          id="workspace"
          ref={workspaceRef}
          aria-label="Project Brief Review Workspace"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        >
          <div className="mb-4 space-y-3">
            <PrivacyNotice
              providerConfigured={providerStatus.providerConfigured}
            />

            {pendingSavedDraft && !hasWorkspaceContent && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-950">
                <span>
                  A local draft saved on this device is available (saved{' '}
                  {new Date(pendingSavedDraft.savedAt).toLocaleString()}).
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestoreSavedDraft}
                    className="rounded-lg bg-blue-600 px-3 py-1 font-semibold text-white hover:bg-blue-700"
                  >
                    Restore Local Draft
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteLocalDraft}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-1 font-semibold text-blue-800 hover:bg-blue-100"
                  >
                    Delete Draft
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <SourceEditor
                textareaRef={textareaRef}
                sourceText={sourceText}
                analyzedSourceText={analysisResult?.sourceText ?? null}
                isAnalyzing={isAnalyzing}
                activeHighlight={activeHighlight}
                hasSavedLocalDraft={hasSavedLocalDraft}
                localDraftNotice={localDraftNotice}
                onChangeText={setSourceText}
                onLoadSample={handleLoadSample}
                onClearInput={handleClearWorkspace}
                onAnalyze={handleAnalyze}
                onSelectOccurrence={handleSelectOccurrence}
                onClearHighlight={() => setActiveHighlight(null)}
                onSaveLocalDraft={handleSaveLocalDraft}
                onDeleteLocalDraft={handleDeleteLocalDraft}
              />
            </div>

            <div className="lg:col-span-7">
              <AnalysisPanel
                result={analysisResult}
                isAnalyzing={isAnalyzing}
                error={errorState}
                activeHighlight={activeHighlight}
                onRetry={handleAnalyze}
                onInspectAuditItem={handleInspectAuditItem}
                onInspectVagueTerm={handleInspectVagueTerm}
                onChangeBrief={handleChangeBrief}
                onResetBrief={handleResetBrief}
                onChangeDeliverables={handleChangeDeliverables}
                onResetDeliverables={handleResetDeliverables}
                onChangeQuestions={handleChangeQuestions}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500 no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div>
            <strong className="text-slate-700">BriefReady</strong> — Evidence-Verified Project Brief Review System · Built by Team Tech Duo (CodeElitePune – Hack With Pune)
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-slate-800 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/report" className="hover:text-slate-800 hover:underline">
              Round 2 Report PDF
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
