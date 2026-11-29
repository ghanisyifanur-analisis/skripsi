import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  FlaskConical,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  AUDIT_FINDINGS,
  HUMAN_APPROVAL_CHECKLIST,
  SEED_EXPERIMENT_OBSERVATIONS,
  VERIFIED_REFERENCES,
  type AuditFinding,
  type ExperimentObservation,
  type ReferenceCluster,
  type ScientificReference,
  type StudyGroup,
} from './data/researchReportData';
import { generateMarkdownReportExport } from './utils/researchStats';
import { OverviewReportView } from './components/OverviewReportView';
import { LiteratureGapsView } from './components/LiteratureGapsView';
import { DesignExperimentView } from './components/DesignExperimentView';
import { AiAssistantVoiceView, type ChatTurn } from './components/AiAssistantVoiceView';
import { MediaStudioView } from './components/MediaStudioView';
import { AuditChecklistView } from './components/AuditChecklistView';

type NavTab = 'overview' | 'literature' | 'experiment' | 'assistant' | 'media' | 'audit';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof FileText }> = [
  { id: 'overview', label: 'Ringkasan & Laporan', icon: FileText },
  { id: 'literature', label: 'Pustaka & Celah Riset', icon: BookOpen },
  { id: 'experiment', label: 'Desain & Eksperimen', icon: FlaskConical },
  { id: 'assistant', label: 'Asisten AI & Suara', icon: MessageSquare },
  { id: 'media', label: 'Studio Media & Analisis', icon: Sparkles },
  { id: 'audit', label: 'Audit & Validitas', icon: ShieldCheck },
];

function WorkspaceShell() {
  const { user, authLoading, authError, signInWithGoogle, signOutUser, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [customReferences, setCustomReferences] = useState<ScientificReference[]>([]);
  const [customObservations, setCustomObservations] = useState<ExperimentObservation[]>([]);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [customAudits, setCustomAudits] = useState<AuditFinding[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatTurn[]>([]);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const allReferences = [...customReferences, ...VERIFIED_REFERENCES];
  const allObservations = [...customObservations, ...SEED_EXPERIMENT_OBSERVATIONS];
  const allAudits = [...customAudits, ...AUDIT_FINDINGS];

  const loadWorkspaceData = useCallback(async () => {
    if (!user) {
      setCustomReferences([]);
      setCustomObservations([]);
      setCustomAudits([]);
      return;
    }
    const token = await getIdToken();
    if (!token) return;
    try {
      const res = await fetch('/api/workspace?sessionId=default', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();

      if (Array.isArray(data.references)) {
        setCustomReferences(
          data.references.map((r: Record<string, unknown>) => ({
            id: `db-ref-${r.id}`,
            dbId: Number(r.id),
            authors: String(r.authors),
            year: Number(r.year),
            title: String(r.title),
            venue: String(r.venue),
            doi: String(r.doi),
            url: `https://doi.org/${String(r.doi)}`,
            cluster: String(r.cluster) as ReferenceCluster,
            sourceType: String(r.sourceType),
            epistemicStatus: 'FAKTA TERVERIFIKASI' as const,
            keyFinding: String(r.keyFinding),
            limitation: String(r.limitation),
            verifiedFullText: Boolean(r.verifiedFullText),
            isCustom: true,
          }))
        );
      }

      if (Array.isArray(data.experimentLogs)) {
        setCustomObservations(
          data.experimentLogs.map((row: Record<string, unknown>) => ({
            id: `db-exp-${row.id}`,
            dbId: Number(row.id),
            participantCode: String(row.participantCode),
            studyGroup: String(row.studyGroup) as StudyGroup,
            baselineGpa: Number(row.baselineGpa),
            ttfScore: Number(row.ttfScore),
            peScore: Number(row.peScore),
            eeScore: Number(row.eeScore),
            trustScore: Number(row.trustScore),
            verLitScore: Number(row.verLitScore),
            completionMinutes: Number(row.completionMinutes),
            verifiedCitationRatio: Number(row.verifiedCitationRatio),
            blindQualityScore: Number(row.blindQualityScore),
            notes: row.notes ? String(row.notes) : undefined,
            isSimulationSeed: false,
          }))
        );
      }

      if (Array.isArray(data.checklist)) {
        const nextChecked: Record<string, boolean> = {};
        for (const item of data.checklist as Array<{ itemKey: string; checked: boolean }>) {
          nextChecked[item.itemKey] = Boolean(item.checked);
        }
        setCheckedMap(nextChecked);
      }

      if (Array.isArray(data.auditNotes)) {
        setCustomAudits(
          data.auditNotes.map((a: Record<string, unknown>) => ({
            id: `db-audit-${a.id}`,
            dbId: Number(a.id),
            severity: String(a.severity) as 'TINGGI' | 'SEDANG' | 'RENDAH',
            title: String(a.title),
            impact: String(a.impact),
            mitigation: String(a.mitigation),
            status: (String(a.status) === 'mitigated' ? 'mitigated' : 'open') as 'open' | 'mitigated',
            isCustom: true,
          }))
        );
      }

      if (Array.isArray(data.chatHistory)) {
        setChatMessages(
          data.chatHistory.map((m: Record<string, unknown>) => ({
            id: `db-chat-${m.id}`,
            role: m.role === 'assistant' ? 'assistant' : 'user',
            model: String(m.model),
            content: String(m.content),
          }))
        );
      }
    } catch {
      setSyncNotice('Tidak dapat memuat data tersimpan saat ini; menampilkan draf lokal.');
    }
  }, [user, getIdToken]);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleAddReference = async (input: {
    authors: string;
    year: number;
    title: string;
    venue: string;
    doi: string;
    cluster: ReferenceCluster;
    sourceType: string;
    keyFinding: string;
    limitation: string;
  }) => {
    const token = await getIdToken();
    if (token) {
      const res = await fetch('/api/references', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan referensi.');
      setCustomReferences((prev) => [
        {
          id: `db-ref-${data.id}`,
          dbId: Number(data.id),
          ...input,
          url: `https://doi.org/${input.doi}`,
          epistemicStatus: 'FAKTA TERVERIFIKASI',
          verifiedFullText: false,
          isCustom: true,
        },
        ...prev,
      ]);
      return;
    }

    setCustomReferences((prev) => [
      {
        id: `local-ref-${Date.now()}`,
        ...input,
        url: `https://doi.org/${input.doi}`,
        epistemicStatus: 'FAKTA TERVERIFIKASI',
        verifiedFullText: false,
        isCustom: true,
      },
      ...prev,
    ]);
  };

  const handleDeleteReference = async (ref: ScientificReference) => {
    const token = await getIdToken();
    if (token && ref.dbId) {
      await fetch(`/api/references/${ref.dbId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setCustomReferences((prev) => prev.filter((item) => item.id !== ref.id));
  };

  const handleAddObservation = async (obs: Omit<ExperimentObservation, 'id'>) => {
    const token = await getIdToken();
    if (token) {
      const res = await fetch('/api/experiments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(obs),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan observasi.');
      setCustomObservations((prev) => [
        { ...obs, id: `db-exp-${data.id}`, dbId: Number(data.id), isSimulationSeed: false },
        ...prev,
      ]);
      return;
    }

    setCustomObservations((prev) => [
      { ...obs, id: `local-exp-${Date.now()}`, isSimulationSeed: false },
      ...prev,
    ]);
  };

  const handleDeleteObservation = async (obs: ExperimentObservation) => {
    const token = await getIdToken();
    if (token && obs.dbId) {
      await fetch(`/api/experiments/${obs.dbId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setCustomObservations((prev) => prev.filter((item) => item.id !== obs.id));
  };

  const handleToggleChecklist = async (itemKey: string, nextChecked: boolean) => {
    setCheckedMap((prev) => ({ ...prev, [itemKey]: nextChecked }));
    const token = await getIdToken();
    if (token) {
      await fetch(`/api/checklist/${encodeURIComponent(itemKey)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ checked: nextChecked }),
      }).catch(() => undefined);
    }
  };

  const handleAddAuditFinding = async (finding: {
    severity: 'TINGGI' | 'SEDANG' | 'RENDAH';
    title: string;
    impact: string;
    mitigation: string;
  }) => {
    const token = await getIdToken();
    if (token) {
      const res = await fetch('/api/audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(finding),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan catatan audit.');
      setCustomAudits((prev) => [
        {
          id: `db-audit-${data.id}`,
          dbId: Number(data.id),
          ...finding,
          status: 'open',
          isCustom: true,
        },
        ...prev,
      ]);
      return;
    }

    setCustomAudits((prev) => [
      {
        id: `local-audit-${Date.now()}`,
        ...finding,
        status: 'open',
        isCustom: true,
      },
      ...prev,
    ]);
  };

  const handleAppendChatMessage = async (turn: Omit<ChatTurn, 'id'>) => {
    const localTurn: ChatTurn = { ...turn, id: `chat-${Date.now()}-${Math.random()}` };
    setChatMessages((prev) => [...prev, localTurn]);

    const token = await getIdToken();
    if (token) {
      await fetch('/api/chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId: 'default',
          role: turn.role,
          model: turn.model,
          content: turn.content,
        }),
      }).catch(() => undefined);
    }
  };

  const handleExportMarkdown = () => {
    const md = generateMarkdownReportExport({
      references: allReferences,
      observations: allObservations,
      checkedMap,
      checklistTitles: HUMAN_APPROVAL_CHECKLIST,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-riset-ai-agents-sistem-informasi.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Ringkasan & Laporan';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-14 px-6 flex items-center border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            RisetSI
          </span>
        </div>

        <nav aria-label="Navigasi ruang kerja riset" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Account Footer */}
        <div className="p-4 border-t border-slate-200">
          {authLoading ? (
            <p className="text-xs text-slate-500">Memeriksa sesi akun...</p>
          ) : user ? (
            <div className="space-y-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {user.displayName || 'Peneliti SI'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-600 leading-relaxed">
                Masuk dengan Google untuk menyimpan pustaka, observasi, dan checklist.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk dengan Google
              </button>
            </div>
          )}
          {authError && <p className="mt-2 text-[11px] text-red-700">{authError}</p>}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold text-slate-900">RisetSI</span>
              <button
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg text-left cursor-pointer ${
                      active ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              {user ? (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar ({user.email})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Masuk dengan Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract (SaaS Dashboard: Breadcrumb left + 1 Primary Action right) */}
        <header className="h-14 px-4 sm:px-8 bg-white border-b border-slate-200 sticky top-0 z-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 whitespace-nowrap">RisetSI</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span className="text-slate-600 truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Ekspor Laporan
            </button>
          </div>
        </header>

        {syncNotice && (
          <div className="px-4 sm:px-8 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-800">
            {syncNotice}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewReportView
              references={allReferences}
              observations={allObservations}
              checkedMap={checkedMap}
              onNavigate={(tab) => setActiveTab(tab as NavTab)}
              onExportMarkdown={handleExportMarkdown}
            />
          )}

          {activeTab === 'literature' && (
            <LiteratureGapsView
              references={allReferences}
              isAuthenticated={Boolean(user)}
              onAddReference={handleAddReference}
              onDeleteReference={handleDeleteReference}
            />
          )}

          {activeTab === 'experiment' && (
            <DesignExperimentView
              observations={allObservations}
              isAuthenticated={Boolean(user)}
              onAddObservation={handleAddObservation}
              onDeleteObservation={handleDeleteObservation}
            />
          )}

          {activeTab === 'assistant' && (
            <AiAssistantVoiceView
              messages={chatMessages}
              isAuthenticated={Boolean(user)}
              onAppendMessage={handleAppendChatMessage}
            />
          )}

          {activeTab === 'media' && <MediaStudioView />}

          {activeTab === 'audit' && (
            <AuditChecklistView
              auditFindings={allAudits}
              checkedMap={checkedMap}
              isAuthenticated={Boolean(user)}
              onToggleChecklist={handleToggleChecklist}
              onAddAuditFinding={handleAddAuditFinding}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceShell />
    </AuthProvider>
  );
}
