import { useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, FileCheck2, FlaskConical } from 'lucide-react';
import {
  ALGORITHMS_LIST,
  AUDIT_FINDINGS,
  HUMAN_APPROVAL_CHECKLIST,
  HYPOTHESES,
  RESEARCH_GAPS,
  RESEARCH_METADATA,
  RESEARCH_VARIABLES,
  type ExperimentObservation,
  type ScientificReference,
} from '../data/researchReportData';
import { computeChecklistProgress, computeGroupSummaries } from '../utils/researchStats';

interface OverviewReportViewProps {
  references: ScientificReference[];
  observations: ExperimentObservation[];
  checkedMap: Record<string, boolean>;
  onNavigate: (tab: string) => void;
  onExportMarkdown: () => void;
}

export function OverviewReportView({
  references,
  observations,
  checkedMap,
  onNavigate,
}: OverviewReportViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const checklistProgress = computeChecklistProgress(
    HUMAN_APPROVAL_CHECKLIST.map((item) => item.key),
    checkedMap
  );
  const groupSummaries = computeGroupSummaries(observations);
  const multiAgentSummary = groupSummaries.find((g) => g.group === 'multi_agent_supervised');

  return (
    <div className="space-y-8">
      {/* Hero Split — Strict 2-column stretch layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Laporan Analisis &amp; Perancangan Penelitian · Sistem Informasi · Bahasa Indonesia
            </p>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
              {RESEARCH_METADATA.topic}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Kerangka penelitian kuantitatif dua studi yang memadukan{' '}
              <span className="font-medium text-slate-800">Task-Technology Fit (TTF)</span>,{' '}
              <span className="font-medium text-slate-800">UTAUT</span>, dan tata kelola{' '}
              <span className="font-medium text-slate-800">Human-in-the-Loop Verification</span>{' '}
              untuk menguji efektivitas nyata alur kerja AI Agents pada skripsi dan penelitian mahasiswa Sistem Informasi.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('literature')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Telusuri 17 Pustaka Ber-DOI
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('experiment')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              Buka Lab Eksperimen
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_research_architecture_1795957789212.jpg"
              alt="Visualisasi meja riset Sistem Informasi dengan prisma kaca dan instrumen analitis"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-56 lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-56 lg:h-full bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
              <FileCheck2 className="w-10 h-10 text-blue-700 mb-3" />
              <p className="text-sm font-semibold text-slate-800">
                Arsitektur Riset Sistem Informasi
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Human-Supervised Multi-Agent Research Workbench
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-width 4-column KPI strip below hero split */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Referensi Terverifikasi</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {references.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">Seluruh sumber ber-DOI asli</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Hipotesis &amp; Celah Riset</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {HYPOTHESES.length} / {RESEARCH_GAPS.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">6 hipotesis · 3 celah tentatif</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Efisiensi Simulasi Multi-Agent</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {multiAgentSummary ? multiAgentSummary.meanEfficiency : 0}
          </p>
          <p className="mt-1 text-xs text-slate-600">poin kualitas/jam (ilustrasi)</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Persetujuan Manusia</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {checklistProgress.completed}/{checklistProgress.total} ({checklistProgress.percent}%)
          </p>
          <p className="mt-1 text-xs text-slate-600">Daftar periksa pra-eksekusi</p>
        </div>
      </section>

      {/* Epistemic Disclosure Bar — clean unboxed hairline notice, no border-l-4 */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Catatan Status Epistemik Laporan
          </h2>
          <span className="text-xs font-mono text-slate-500">
            FAKTA TERVERIFIKASI · ANALISIS · ASUMSI · BELUM TERBUKTI
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          {RESEARCH_METADATA.epistemicNotice}
        </p>
      </section>

      {/* Full 9-Section Structured Indonesian Research Report */}
      <article className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <div className="p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">
            Laporan Penelitian Lengkap (9 Tahap Metodologis)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ringkasan eksekutif terstruktur sesuai 9 tugas analisis penelitian mahasiswa Sistem Informasi.
          </p>
        </div>

        {/* Section 1 */}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              01. Tinjauan Pustaka Terverifikasi ({references.length} Referensi Ilmiah)
            </h3>
            <span className="text-xs font-medium text-emerald-700">FAKTA TERVERIFIKASI</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Pustaka dikelompokkan ke dalam tiga klaster utama: (1) Arsitektur AI Agents &amp; Otomasi Riset
            (Gottweis et al., 2026; Ghareeb et al., 2026; Lu et al., 2026; Beel et al., 2025; Si et al., 2025; Xi et al., 2025),
            (2) Produktivitas &amp; Adopsi AI Mahasiswa (Noy &amp; Zhang, 2023; Okulicz-Kozaryn, 2026; Álvarez-Jiménez et al., 2026;
            Baek et al., 2024; Strzelecki, 2025), serta (3) Kerangka Teori Sistem Informasi (Al-Emran et al., 2025;
            Khandelwal &amp; Kapoor, 2026; Huang &amp; Luo, 2026; Rasool et al., 2025; Goodhue &amp; Thompson, 1995; Venkatesh et al., 2003).
          </p>
          <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-xs text-slate-600">
            {references.slice(0, 6).map((ref) => (
              <div key={ref.id} className="flex items-start justify-between gap-2 py-1 border-b border-slate-100">
                <span className="truncate">
                  <strong className="text-slate-800">{ref.authors.split(',')[0]} ({ref.year})</strong> — {ref.title}
                </span>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 hover:underline whitespace-nowrap shrink-0 font-mono"
                >
                  DOI
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('literature')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Lihat seluruh {references.length} referensi, DOI lengkap, dan penelusuran Google Search/Maps →
          </button>
        </div>

        {/* Section 2 */}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              02. Identifikasi Kandidat Research Gap
            </h3>
            <span className="text-xs font-medium text-amber-700">ANALISIS (TENTATIF)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
            {RESEARCH_GAPS.map((gap, index) => (
              <div key={gap.id} className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500">
                  Celah 0{index + 1} · {gap.category}
                </p>
                <h4 className="text-sm font-semibold text-slate-900">{gap.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{gap.proposedContribution}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3 & 4 */}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              03–04. Variabel Penelitian (X, M, W, Y, C) &amp; 6 Hipotesis Teruji
            </h3>
            <span className="text-xs font-medium text-slate-600">ANALISIS KONSEPTUAL</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Variabel independen mencakup <span className="font-mono text-slate-800">TTF</span>,{' '}
            <span className="font-mono text-slate-800">PE</span>,{' '}
            <span className="font-mono text-slate-800">EE</span>, dan{' '}
            <span className="font-mono text-slate-800">USE_MA</span>; dimediasi oleh{' '}
            <span className="font-mono text-slate-800">TRUST</span> (Calibrated Perceived Trust) dan dimoderasi oleh{' '}
            <span className="font-mono text-slate-800">VER_LIT</span> (Disiplin Verifikasi &amp; Literasi AI) untuk
            memprediksi <span className="font-mono text-slate-800">RES_EFF</span> (Efisiensi Penelitian objektif &amp; persepsi)
            dengan mengontrol kovariat akademik (<span className="font-mono text-slate-800">CTRL</span>: IPK awal, semester, pengalaman riset).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {RESEARCH_VARIABLES.slice(0, 4).map((v) => (
              <div key={v.code} className="py-2 border-t border-slate-100">
                <p className="text-xs font-mono text-blue-700 font-semibold">
                  {v.code} · {v.role}
                </p>
                <p className="text-xs font-medium text-slate-900 mt-0.5">{v.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5, 6, 7 */}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              05–07. Metode Kuantitatif Dua Studi, Algoritma &amp; Rancangan Python
            </h3>
            <span className="text-xs font-medium text-slate-600">RANCANGAN BELUM DIEKSEKUSI</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Studi 1 (Survei Eksplanatori, N = 200–300 mahasiswa SI):</strong> dianalisis dengan{' '}
            <span className="font-medium text-slate-800">PLS-SEM</span> dan{' '}
            <span className="font-medium text-slate-800">Hybrid SEM-ANN</span> untuk menangkap hubungan linear serta non-linear.{' '}
            <strong>Studi 2 (Kuasi-Eksperimen 3-Arm RCT, N = 90–120):</strong> membandingkan Kontrol Manual, Chatbot Tunggal,
            dan Human-Supervised Multi-Agent dengan penilaian buta (<em>blind grading</em>) menggunakan uji{' '}
            <span className="font-medium text-slate-800">Kruskal-Wallis / ANCOVA</span> serta model prediktif{' '}
            <span className="font-medium text-slate-800">Ridge Baseline, Random Forest, HistGradientBoosting + SHAP</span> di Python.
          </p>
          <div className="pt-1 text-xs text-slate-500">
            Algoritma utama: {ALGORITHMS_LIST.slice(0, 4).map((a) => a.name).join(' · ')}
          </div>
        </div>

        {/* Section 8 & 9 */}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              08–09. Audit Validitas Metodologi &amp; Daftar Persetujuan Manusia
            </h3>
            <span className="text-xs font-medium text-red-700">
              {AUDIT_FINDINGS.filter((a) => a.severity === 'TINGGI').length} RISIKO TINGGI TERIDENTIFIKASI
            </span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Audit independen mengidentifikasi tiga risiko utama tingkat tinggi: Bias Transfer Domain (biomedis ke SI),
            Bias Self-Report &amp; Ilusi Produktivitas, serta Privasi Data / Integritas Akademik. Pengumpulan data riil
            dan eksekusi skrip Python wajib menunggu penyelesaian seluruh 5 butir Human Approval Checklist.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Buka Audit Validitas &amp; Lengkapi Daftar Persetujuan ({checklistProgress.completed}/{checklistProgress.total}) →
          </button>
        </div>
      </article>
    </div>
  );
}
