import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import {
  HUMAN_APPROVAL_CHECKLIST,
  type AuditFinding,
} from '../data/researchReportData';
import { computeChecklistProgress } from '../utils/researchStats';

interface AuditChecklistViewProps {
  auditFindings: AuditFinding[];
  checkedMap: Record<string, boolean>;
  isAuthenticated: boolean;
  onToggleChecklist: (itemKey: string, nextChecked: boolean) => Promise<void>;
  onAddAuditFinding: (finding: {
    severity: 'TINGGI' | 'SEDANG' | 'RENDAH';
    title: string;
    impact: string;
    mitigation: string;
  }) => Promise<void>;
}

export function AuditChecklistView({
  auditFindings,
  checkedMap,
  isAuthenticated,
  onToggleChecklist,
  onAddAuditFinding,
}: AuditChecklistViewProps) {
  const [showAddAudit, setShowAddAudit] = useState(false);
  const [severity, setSeverity] = useState<'TINGGI' | 'SEDANG' | 'RENDAH'>('SEDANG');
  const [title, setTitle] = useState('');
  const [impact, setImpact] = useState('');
  const [mitigation, setMitigation] = useState('');
  const [auditError, setAuditError] = useState<string | null>(null);
  const [savingAudit, setSavingAudit] = useState(false);

  const progress = computeChecklistProgress(
    HUMAN_APPROVAL_CHECKLIST.map((item) => item.key),
    checkedMap
  );

  const handleSubmitAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuditError(null);
    if (!title.trim() || !impact.trim() || !mitigation.trim()) {
      setAuditError('Judul risiko, dampak, dan tindakan perbaikan wajib diisi.');
      return;
    }

    setSavingAudit(true);
    try {
      await onAddAuditFinding({
        severity,
        title: title.trim(),
        impact: impact.trim(),
        mitigation: mitigation.trim(),
      });
      setTitle('');
      setImpact('');
      setMitigation('');
      setShowAddAudit(false);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Gagal menambahkan temuan audit.');
    } finally {
      setSavingAudit(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Human Approval Checklist */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Human Approval Checklist (Wajib Sebelum Eksekusi Lapangan)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Seluruh 5 gerbang persetujuan peneliti/dosen harus terpenuhi sebelum pengumpulan data riil dan eksekusi skrip Python.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-slate-500">Progres Persetujuan</p>
            <p className="text-lg font-bold font-mono tabular-nums text-blue-700">
              {progress.completed} / {progress.total} ({progress.percent}%)
            </p>
          </div>
        </div>

        {/* Clean Progress Track */}
        <div className="h-1.5 bg-slate-100 w-full">
          <div
            className="h-full bg-blue-700 transition-all duration-200"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <div className="divide-y divide-slate-200">
          {HUMAN_APPROVAL_CHECKLIST.map((item) => {
            const checked = Boolean(checkedMap[item.key]);
            return (
              <label
                key={item.key}
                className="flex items-start gap-4 p-5 sm:px-6 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => void onToggleChecklist(item.key, e.target.checked)}
                  className="mt-1 w-4 h-4 accent-blue-700 rounded shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={checked ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                      {checked ? 'Disetujui' : 'Menunggu Persetujuan'}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 text-sm font-semibold ${
                      checked ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Independent Methodology & Source Validity Audit */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Audit Metodologi &amp; Validitas Sumber ({auditFindings.length} Temuan)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Evaluasi kritis berperingkat keparahan (TINGGI, SEDANG, RENDAH) beserta tindakan mitigasi konkret.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddAudit((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showAddAudit ? 'Tutup Formulir' : 'Tambah Catatan Audit'}
          </button>
        </div>

        {showAddAudit && (
          <form
            onSubmit={handleSubmitAudit}
            className="p-6 bg-slate-50 border-b border-slate-200 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Catat Temuan Audit Baru</h3>
              {!isAuthenticated && (
                <span className="text-xs text-amber-700">
                  Mode Tamu: tersimpan di sesi lokal. Masuk dengan Google untuk menyimpan permanen.
                </span>
              )}
            </div>

            {auditError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {auditError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="audit-severity" className="block text-xs font-medium text-slate-700 mb-1">
                  Keparahan
                </label>
                <select
                  id="audit-severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as 'TINGGI' | 'SEDANG' | 'RENDAH')}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="TINGGI">TINGGI</option>
                  <option value="SEDANG">SEDANG</option>
                  <option value="RENDAH">RENDAH</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label htmlFor="audit-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Judul Temuan Risiko *
                </label>
                <input
                  id="audit-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Bias Seleksi Kampus Tunggal"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="audit-impact" className="block text-xs font-medium text-slate-700 mb-1">
                  Penjelasan &amp; Dampak *
                </label>
                <textarea
                  id="audit-impact"
                  rows={2}
                  value={impact}
                  onChange={(e) => setImpact(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="audit-mitigation" className="block text-xs font-medium text-slate-700 mb-1">
                  Tindakan Perbaikan Konkret *
                </label>
                <textarea
                  id="audit-mitigation"
                  rows={2}
                  value={mitigation}
                  onChange={(e) => setMitigation(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddAudit(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingAudit}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                {savingAudit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Simpan Temuan Audit
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <th className="py-3 px-4 font-semibold">Keparahan</th>
                <th className="py-3 px-4 font-semibold">Temuan Audit &amp; Dampak</th>
                <th className="py-3 px-4 font-semibold">Tindakan Perbaikan Konkret</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {auditFindings.map((item) => {
                const severityColor =
                  item.severity === 'TINGGI'
                    ? 'text-red-700 font-semibold'
                    : item.severity === 'SEDANG'
                      ? 'text-amber-700 font-semibold'
                      : 'text-slate-600 font-semibold';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 align-top">
                    <td className={`py-3.5 px-4 text-xs font-mono whitespace-nowrap ${severityColor}`}>
                      {item.severity}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.impact}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 leading-relaxed">
                      {item.mitigation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
