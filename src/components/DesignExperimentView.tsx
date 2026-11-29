import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, FlaskConical, Loader2, Plus, Trash2 } from 'lucide-react';
import {
  ALGORITHMS_LIST,
  HYPOTHESES,
  PYTHON_EXPERIMENT_TEMPLATE,
  RESEARCH_VARIABLES,
  type ExperimentObservation,
  type StudyGroup,
} from '../data/researchReportData';
import {
  GROUP_LABELS,
  computeGroupSummaries,
  computeKruskalWallisEfficiency,
  computeQualityAdjustedEfficiency,
} from '../utils/researchStats';

interface DesignExperimentViewProps {
  observations: ExperimentObservation[];
  isAuthenticated: boolean;
  onAddObservation: (obs: Omit<ExperimentObservation, 'id'>) => Promise<void>;
  onDeleteObservation: (obs: ExperimentObservation) => Promise<void>;
}

export function DesignExperimentView({
  observations,
  isAuthenticated,
  onAddObservation,
  onDeleteObservation,
}: DesignExperimentViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'design' | 'lab' | 'python'>('design');
  const [copiedCode, setCopiedCode] = useState(false);

  // Add Observation Form State
  const [participantCode, setParticipantCode] = useState('');
  const [studyGroup, setStudyGroup] = useState<StudyGroup>('multi_agent_supervised');
  const [baselineGpa, setBaselineGpa] = useState('3.60');
  const [ttfScore, setTtfScore] = useState('4.5');
  const [verLitScore, setVerLitScore] = useState('4.4');
  const [completionMinutes, setCompletionMinutes] = useState('65');
  const [verifiedCitationPct, setVerifiedCitationPct] = useState('95');
  const [blindQualityScore, setBlindQualityScore] = useState('89');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savingObs, setSavingObs] = useState(false);

  const groupSummaries = useMemo(() => computeGroupSummaries(observations), [observations]);
  const kwResult = useMemo(() => computeKruskalWallisEfficiency(observations), [observations]);

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(PYTHON_EXPERIMENT_TEMPLATE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleSubmitObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const code = participantCode.trim();
    const gpa = Number(baselineGpa);
    const mins = Number(completionMinutes);
    const citRatio = Number(verifiedCitationPct) / 100;
    const quality = Number(blindQualityScore);
    const ttf = Number(ttfScore);
    const verLit = Number(verLitScore);

    if (!code) {
      setFormError('Kode partisipan anonim (mis. OBS-A04) wajib diisi.');
      return;
    }
    if (Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
      setFormError('IPK awal harus berada pada rentang 0,00 sampai 4,00.');
      return;
    }
    if (Number.isNaN(mins) || mins < 5 || mins > 360) {
      setFormError('Waktu penyelesaian harus antara 5 hingga 360 menit.');
      return;
    }
    if (Number.isNaN(citRatio) || citRatio < 0 || citRatio > 1) {
      setFormError('Rasio sitasi valid harus antara 0% hingga 100%.');
      return;
    }
    if (Number.isNaN(quality) || quality < 0 || quality > 100) {
      setFormError('Skor kualitas penilai buta harus antara 0 hingga 100.');
      return;
    }

    setSavingObs(true);
    try {
      await onAddObservation({
        participantCode: code,
        studyGroup,
        baselineGpa: gpa,
        ttfScore: ttf,
        peScore: ttf,
        eeScore: 4.2,
        trustScore: 4.1,
        verLitScore: verLit,
        completionMinutes: mins,
        verifiedCitationRatio: citRatio,
        blindQualityScore: quality,
        notes: notes.trim() || undefined,
      });
      setParticipantCode('');
      setNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan observasi.');
    } finally {
      setSavingObs(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveSubTab('design')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'design'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Variabel, Hipotesis &amp; Metode
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('lab')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'lab'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Lab Efisiensi &amp; Kruskal-Wallis ({observations.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('python')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'python'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Skrip Eksperimen Python
          </button>
        </div>
      </div>

      {/* TAB 1: Variables, Hypotheses, Methodology, Algorithms */}
      {activeSubTab === 'design' && (
        <div className="space-y-6">
          {/* Variables Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                Operasionalisasi Variabel Penelitian (X, M, W, Y, C)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Integrasi Task-Technology Fit (TTF), UTAUT, Calibrated Trust, dan Disiplin Verifikasi Manusia.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Kode</th>
                    <th className="py-3 px-4 font-semibold">Peran</th>
                    <th className="py-3 px-4 font-semibold">Variabel &amp; Definisi Operasional</th>
                    <th className="py-3 px-4 font-semibold">Landasan Teori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {RESEARCH_VARIABLES.map((v) => (
                    <tr key={v.code} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">
                        {v.code}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {v.role}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">{v.name}</p>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{v.definition}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Indikator: {v.indicators.join(' · ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {v.theoreticalBasis}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Hypotheses */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                Rumusan Hipotesis Penelitian (H1–H6)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Setiap hipotesis terikat langsung pada pertanyaan penelitian (RQ) dan metode uji statistik kuantitatif.
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {HYPOTHESES.map((h) => (
                <div key={h.code} className="p-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                  <div className="lg:col-span-2 flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-blue-700">{h.code}</span>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-600">{h.rq}</span>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-sm text-slate-800 leading-relaxed">{h.statement}</p>
                  </div>
                  <div className="lg:col-span-3 text-xs text-slate-600 lg:text-right">
                    <p className="font-mono text-slate-800 font-medium">{h.path}</p>
                    <p className="mt-0.5">{h.testMethod}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Two-Study Quantitative Design + Algorithms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Rancangan Metode Kuantitatif Dua Studi
              </h2>
              <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Studi 1: Survei Eksplanatori (N = 200–300 Mahasiswa SI)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">
                    Purposive stratified sampling pada mahasiswa S1/S2 Sistem Informasi yang mengambil
                    Metodologi Penelitian atau Skripsi. Skala Likert 5 poin, uji reliabilitas (CA &amp; CR ≥ 0,70),
                    AVE ≥ 0,50, HTMT &lt; 0,85, dan kontrol Common Method Bias (full collinearity VIF &lt; 3,3).
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Studi 2: Kuasi-Eksperimen 3-Arm RCT (N = 90–120 Mahasiswa SI)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">
                    Pengacakan terstratifikasi berdasarkan IPK awal ke 3 kelompok: (A) Kontrol Manual,
                    (B) Single-Turn Chatbot, dan (C) Human-Supervised Multi-Agent AI. Tugas standar 120 menit
                    (mini literature review 5 sumber + gap + variabel X–Y + desain metode) dinilai secara buta
                    oleh dua dosen Sistem Informasi.
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Algoritma Kuantitatif &amp; Orkestrasi AI Agents
              </h2>
              <div className="divide-y divide-slate-100">
                {ALGORITHMS_LIST.map((alg) => (
                  <div key={alg.name} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{alg.name}</p>
                      <span className="text-[11px] text-slate-500 whitespace-nowrap">{alg.layer}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{alg.purpose}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive Experiment Efficiency Lab */}
      {activeSubTab === 'lab' && (
        <div className="space-y-6">
          {/* Epistemic Disclaimer */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-amber-700">
                PERHATIAN EPISTEMIK · SIMULASI ILUSTRASI &amp; LOG PENELITI
              </p>
              <p className="text-xs text-slate-600 mt-1">
                9 baris berawalan <span className="font-mono text-slate-800">SIM-*</span> adalah data simulasi
                ilustrasi untuk memverifikasi perhitungan rumus efisiensi &amp; Kruskal-Wallis. Tambah data observasi
                anonim Anda setelah persetujuan Komisi Etik.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-xs text-slate-500">Uji Kruskal-Wallis (Quality-Adjusted Efficiency)</p>
              <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
                H = {kwResult.hStatistic} · p ≈ {kwResult.pValueApprox}
              </p>
            </div>
          </div>

          {/* Live Group Summary Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Ringkasan Statistik Antar-Kelompok Eksperimen (Live Recalculation)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Kelompok Eksperimen</th>
                    <th className="py-3 px-4 font-semibold text-right">N</th>
                    <th className="py-3 px-4 font-semibold text-right">Rata-rata Waktu (mnt)</th>
                    <th className="py-3 px-4 font-semibold text-right">Median Waktu (mnt)</th>
                    <th className="py-3 px-4 font-semibold text-right">Sitasi Valid (%)</th>
                    <th className="py-3 px-4 font-semibold text-right">Skor Kualitas Buta</th>
                    <th className="py-3 px-4 font-semibold text-right">Efisiensi (poin/jam)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono text-xs tabular-nums">
                  {groupSummaries.map((row) => (
                    <tr key={row.group} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-sans font-semibold text-slate-900">
                        {row.label}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700">{row.count}</td>
                      <td className="py-3 px-4 text-right text-slate-700">{row.meanMinutes}</td>
                      <td className="py-3 px-4 text-right text-slate-700">{row.medianMinutes}</td>
                      <td className="py-3 px-4 text-right text-slate-700">{row.meanCitationRatio}%</td>
                      <td className="py-3 px-4 text-right text-slate-700">{row.meanQuality}</td>
                      <td className="py-3 px-4 text-right font-semibold text-blue-700">
                        {row.meanEfficiency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Add Participant Observation Form */}
          <form
            onSubmit={handleSubmitObservation}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Catat Observasi Partisipan Baru (Anonim)
              </h3>
              {!isAuthenticated && (
                <span className="text-xs text-amber-700">
                  Masuk dengan Google agar observasi tersimpan permanen di basis data.
                </span>
              )}
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="obs-code" className="block text-xs font-medium text-slate-700 mb-1">
                  Kode Anonim *
                </label>
                <input
                  id="obs-code"
                  type="text"
                  value={participantCode}
                  onChange={(e) => setParticipantCode(e.target.value)}
                  placeholder="OBS-A04"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="obs-group" className="block text-xs font-medium text-slate-700 mb-1">
                  Kelompok Eksperimen
                </label>
                <select
                  id="obs-group"
                  value={studyGroup}
                  onChange={(e) => setStudyGroup(e.target.value as StudyGroup)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="control_manual">Kontrol Manual</option>
                  <option value="single_chatbot">Chatbot Tunggal</option>
                  <option value="multi_agent_supervised">Multi-Agent Terawasi</option>
                </select>
              </div>
              <div>
                <label htmlFor="obs-minutes" className="block text-xs font-medium text-slate-700 mb-1">
                  Waktu Selesai (menit)
                </label>
                <input
                  id="obs-minutes"
                  type="number"
                  value={completionMinutes}
                  onChange={(e) => setCompletionMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="obs-quality" className="block text-xs font-medium text-slate-700 mb-1">
                  Skor Kualitas Buta (0–100)
                </label>
                <input
                  id="obs-quality"
                  type="number"
                  value={blindQualityScore}
                  onChange={(e) => setBlindQualityScore(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="obs-citation" className="block text-xs font-medium text-slate-700 mb-1">
                  Sitasi Valid (%)
                </label>
                <input
                  id="obs-citation"
                  type="number"
                  value={verifiedCitationPct}
                  onChange={(e) => setVerifiedCitationPct(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="obs-gpa" className="block text-xs font-medium text-slate-700 mb-1">
                  IPK Awal (0–4.00)
                </label>
                <input
                  id="obs-gpa"
                  type="number"
                  step="0.01"
                  value={baselineGpa}
                  onChange={(e) => setBaselineGpa(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="obs-ttf" className="block text-xs font-medium text-slate-700 mb-1">
                  Skor TTF (1–5)
                </label>
                <input
                  id="obs-ttf"
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={ttfScore}
                  onChange={(e) => setTtfScore(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="obs-verlit" className="block text-xs font-medium text-slate-700 mb-1">
                  Skor VER_LIT (1–5)
                </label>
                <input
                  id="obs-verlit"
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={verLitScore}
                  onChange={(e) => setVerLitScore(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <input
                type="text"
                aria-label="Catatan observasi"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan singkat penilai (opsional, tanpa data pribadi)"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={savingObs}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {savingObs ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Tambah Observasi
              </button>
            </div>
          </form>

          {/* Observation Ledger Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Daftar Observasi Eksperimen ({observations.length} Baris)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-2.5 px-4 font-semibold">Kode</th>
                    <th className="py-2.5 px-4 font-semibold">Kelompok</th>
                    <th className="py-2.5 px-4 font-semibold text-right">IPK</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Menit</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Sitasi Valid</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Kualitas</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Efisiensi</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {observations.map((obs) => {
                    const eff = computeQualityAdjustedEfficiency(
                      obs.blindQualityScore,
                      obs.completionMinutes
                    );
                    return (
                      <tr key={obs.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {obs.participantCode}
                          {obs.isSimulationSeed && (
                            <span className="ml-1.5 font-sans font-normal text-[11px] text-slate-400">
                              simulasi
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-slate-700">
                          {GROUP_LABELS[obs.studyGroup]}
                        </td>
                        <td className="py-2.5 px-4 text-right text-slate-600">
                          {obs.baselineGpa.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4 text-right text-slate-700">
                          {obs.completionMinutes}
                        </td>
                        <td className="py-2.5 px-4 text-right text-slate-700">
                          {Math.round(obs.verifiedCitationRatio * 100)}%
                        </td>
                        <td className="py-2.5 px-4 text-right text-slate-700">
                          {obs.blindQualityScore}
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-blue-700">
                          {eff}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {!obs.isSimulationSeed ? (
                            <button
                              type="button"
                              aria-label={`Hapus observasi ${obs.participantCode}`}
                              onClick={() => onDeleteObservation(obs)}
                              className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Python Experiment Template */}
      {activeSubTab === 'python' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Rancangan Pipeline Eksperimen Python (Anti-Leakage &amp; Reproduksibel)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Status: Template siap tinjau (belum dieksekusi pada data lapangan). Menggunakan StratifiedKFold, Pipeline preprocessing, Kruskal-Wallis, Ridge Baseline, RandomForest, HistGradientBoosting, dan MLP/ANN.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPython}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Kode Disalin' : 'Salin Skrip Python'}
            </button>
          </div>
          <div className="p-6 bg-slate-950 text-slate-100 overflow-x-auto">
            <pre className="text-xs font-mono leading-relaxed">
              <code>{PYTHON_EXPERIMENT_TEMPLATE}</code>
            </pre>
          </div>
          <div className="p-6 border-t border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-600">
            <div>
              <p className="font-semibold text-slate-900">1. Pencegahan Data Leakage</p>
              <p className="mt-1">
                Split hold-out dilakukan sebelum imputasi dan standardisasi. Seluruh transformator dibungkus dalam scikit-learn Pipeline.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">2. Reproduksibilitas Penuh</p>
              <p className="mt-1">
                Seed terkunci (RANDOM_STATE = 42), simpan hash SHA-256 dataset anonim, versi paket Python, dan ID model LLM pada lampiran OSF.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">3. Kebutuhan Komputasi</p>
              <p className="mt-1">
                Ringan (CPU lokal standar, RAM &lt; 2 GB, eksekusi &lt; 30 detik untuk N ≤ 1.000 baris).
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
