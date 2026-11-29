import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  RESEARCH_GAPS,
  type ReferenceCluster,
  type ScientificReference,
} from '../data/researchReportData';
import { filterReferences } from '../utils/researchStats';

interface LiteratureGapsViewProps {
  references: ScientificReference[];
  isAuthenticated: boolean;
  onAddReference: (ref: {
    authors: string;
    year: number;
    title: string;
    venue: string;
    doi: string;
    cluster: ReferenceCluster;
    sourceType: string;
    keyFinding: string;
    limitation: string;
  }) => Promise<void>;
  onDeleteReference: (ref: ScientificReference) => Promise<void>;
}

const CLUSTERS: Array<'ALL' | ReferenceCluster> = [
  'ALL',
  'Arsitektur AI Agents & Otomasi Riset',
  'Produktivitas & Adopsi AI Mahasiswa',
  'Kerangka Teori Sistem Informasi',
];

const CAMPUS_CITY_PRESETS = [
  { label: 'Jakarta / Depok (UI)', lat: -6.3606, lng: 106.8272 },
  { label: 'Bandung (ITB)', lat: -6.8915, lng: 107.6107 },
  { label: 'Yogyakarta (UGM)', lat: -7.7714, lng: 110.3775 },
  { label: 'Surabaya (ITS)', lat: -7.2824, lng: 112.7949 },
];

export function LiteratureGapsView({
  references,
  isAuthenticated,
  onAddReference,
  onDeleteReference,
}: LiteratureGapsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCluster, setActiveCluster] = useState<'ALL' | ReferenceCluster>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add reference form state
  const [authors, setAuthors] = useState('');
  const [year, setYear] = useState('2025');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [doi, setDoi] = useState('');
  const [cluster, setCluster] = useState<ReferenceCluster>('Kerangka Teori Sistem Informasi');
  const [keyFinding, setKeyFinding] = useState('');
  const [limitation, setLimitation] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savingRef, setSavingRef] = useState(false);

  // Grounding tab state: Google Search vs Google Maps
  const [groundingTab, setGroundingTab] = useState<'search' | 'maps'>('search');

  // Search Grounding state
  const [webQuery, setWebQuery] = useState(
    'Empirical studies on multi-agent AI assistants for university information systems student research 2025 2026 DOI'
  );
  const [webLoading, setWebLoading] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);
  const [webResult, setWebResult] = useState<{
    text: string;
    sources: Array<{ title: string; uri: string }>;
  } | null>(null);

  // Maps Grounding state
  const [mapsQuery, setMapsQuery] = useState(
    'Perpustakaan universitas, laboratorium sistem informasi, dan pusat riset teknologi terdekat'
  );
  const [selectedCity, setSelectedCity] = useState(CAMPUS_CITY_PRESETS[0]);
  const [customCoords, setCustomCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [mapsResult, setMapsResult] = useState<{
    text: string;
    places: Array<{ title: string; uri: string }>;
  } | null>(null);

  const filteredRefs = useMemo(
    () => filterReferences(references, searchQuery, activeCluster),
    [references, searchQuery, activeCluster]
  );

  const handleCreateReference = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedYear = Number(year);
    if (!authors.trim() || !title.trim() || !venue.trim() || !doi.trim()) {
      setFormError('Penulis, judul, jurnal/venue, dan DOI asli wajib diisi.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1950 || parsedYear > 2030) {
      setFormError('Tahun terbit harus berupa angka valid antara 1950 hingga 2030.');
      return;
    }

    setSavingRef(true);
    try {
      await onAddReference({
        authors: authors.trim(),
        year: parsedYear,
        title: title.trim(),
        venue: venue.trim(),
        doi: doi.trim().replace(/^https?:\/\/doi\.org\//i, ''),
        cluster,
        sourceType: 'Referensi Tambahan Peneliti',
        keyFinding: keyFinding.trim() || 'Temuan utama perlu dilengkapi setelah telaah naskah penuh.',
        limitation: limitation.trim() || 'Memerlukan audit naskah penuh.',
      });
      setAuthors('');
      setTitle('');
      setVenue('');
      setDoi('');
      setKeyFinding('');
      setLimitation('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan referensi.');
    } finally {
      setSavingRef(false);
    }
  };

  const handleRunSearchGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webQuery.trim()) return;
    setWebLoading(true);
    setWebError(null);
    try {
      const res = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: webQuery.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Penelusuran Google Search gagal.');
      }
      setWebResult({ text: data.text || '', sources: data.sources || [] });
    } catch (err) {
      setWebError(err instanceof Error ? err.message : 'Terjadi kesalahan penelusuran web.');
    } finally {
      setWebLoading(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setMapsError('Geolocation tidak didukung pada peramban ini.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setMapsError(null);
      },
      () => {
        setMapsError('Izin lokasi ditolak; menggunakan koordinat kota kampus yang dipilih.');
      }
    );
  };

  const handleRunMapsGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapsQuery.trim()) return;
    setMapsLoading(true);
    setMapsError(null);
    const coords = customCoords ?? { lat: selectedCity.lat, lng: selectedCity.lng };
    try {
      const res = await fetch('/api/gemini/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: mapsQuery.trim(),
          latitude: coords.lat,
          longitude: coords.lng,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Penelusuran Google Maps gagal.');
      }
      setMapsResult({ text: data.text || '', places: data.places || [] });
    } catch (err) {
      setMapsError(err instanceof Error ? err.message : 'Terjadi kesalahan Google Maps Grounding.');
    } finally {
      setMapsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Verified Reference Index */}
      <section className="bg-white border border-slate-200 rounded-xl">
        <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Indeks Pustaka Ilmiah Terverifikasi ({filteredRefs.length} dari {references.length})
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Setiap sumber dilengkapi DOI asli terverifikasi. Klik tautan DOI untuk audit naskah penuh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showAddForm ? 'Tutup Formulir' : 'Tambah Referensi Ber-DOI'}
          </button>
        </div>

        {/* Add Reference Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateReference}
            className="p-6 bg-slate-50 border-b border-slate-200 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Tambah Sumber Ilmiah Baru (Wajib DOI Asli)
              </h3>
              {!isAuthenticated && (
                <span className="text-xs text-amber-700">
                  Mode Tamu: tersimpan di sesi lokal. Masuk dengan Google untuk menyimpan permanen.
                </span>
              )}
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="ref-authors" className="block text-xs font-medium text-slate-700 mb-1">
                  Penulis *
                </label>
                <input
                  id="ref-authors"
                  type="text"
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                  placeholder="Contoh: Davis, F. D."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ref-year" className="block text-xs font-medium text-slate-700 mb-1">
                  Tahun *
                </label>
                <input
                  id="ref-year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ref-doi" className="block text-xs font-medium text-slate-700 mb-1">
                  DOI Asli *
                </label>
                <input
                  id="ref-doi"
                  type="text"
                  value={doi}
                  onChange={(e) => setDoi(e.target.value)}
                  placeholder="10.xxxx/xxxxx"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="ref-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Judul Artikel *
                </label>
                <input
                  id="ref-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Judul lengkap artikel ilmiah"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ref-cluster" className="block text-xs font-medium text-slate-700 mb-1">
                  Klaster Pustaka
                </label>
                <select
                  id="ref-cluster"
                  value={cluster}
                  onChange={(e) => setCluster(e.target.value as ReferenceCluster)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Arsitektur AI Agents & Otomasi Riset">
                    Arsitektur AI Agents &amp; Otomasi Riset
                  </option>
                  <option value="Produktivitas & Adopsi AI Mahasiswa">
                    Produktivitas &amp; Adopsi AI Mahasiswa
                  </option>
                  <option value="Kerangka Teori Sistem Informasi">
                    Kerangka Teori Sistem Informasi
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="ref-venue" className="block text-xs font-medium text-slate-700 mb-1">
                  Jurnal / Prosiding *
                </label>
                <input
                  id="ref-venue"
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="MIS Quarterly, 13(3), 319–340"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ref-finding" className="block text-xs font-medium text-slate-700 mb-1">
                  Temuan Kunci
                </label>
                <input
                  id="ref-finding"
                  type="text"
                  value={keyFinding}
                  onChange={(e) => setKeyFinding(e.target.value)}
                  placeholder="Ringkasan temuan empiris"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ref-limitation" className="block text-xs font-medium text-slate-700 mb-1">
                  Keterbatasan Sumber
                </label>
                <input
                  id="ref-limitation"
                  type="text"
                  value={limitation}
                  onChange={(e) => setLimitation(e.target.value)}
                  placeholder="Batasan konteks atau metode"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingRef}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                {savingRef && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Referensi
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Toolbar */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {CLUSTERS.map((item) => {
              const label =
                item === 'ALL'
                  ? 'Semua Klaster'
                  : item === 'Arsitektur AI Agents & Otomasi Riset'
                    ? 'AI Agents'
                    : item === 'Produktivitas & Adopsi AI Mahasiswa'
                      ? 'Riset Mahasiswa'
                      : 'Kerangka Teori SI';
              const active = activeCluster === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveCluster(item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Cari penulis, judul, DOI, atau teori"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari penulis, judul, UTAUT, DOI..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Reference List */}
        {filteredRefs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              Tidak ada referensi yang cocok dengan filter pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCluster('ALL');
              }}
              className="mt-3 px-4 py-2 text-xs font-medium text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 cursor-pointer"
            >
              Reset Filter Pustaka
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredRefs.map((ref, idx) => (
              <div key={ref.id} className="p-5 sm:px-6 hover:bg-slate-50/70 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-mono text-slate-700 font-medium">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ref.cluster}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ref.sourceType}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          ref.epistemicStatus === 'PREPRINT TERVERIFIKASI'
                            ? 'text-amber-700 font-medium'
                            : 'text-emerald-700 font-medium'
                        }
                      >
                        {ref.epistemicStatus}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                      {ref.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {ref.authors} ({ref.year}). <em>{ref.venue}</em>.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pt-1 sm:pt-0">
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
                    >
                      doi:{ref.doi}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {ref.isCustom && (
                      <button
                        type="button"
                        aria-label={`Hapus referensi ${ref.title}`}
                        onClick={() => onDeleteReference(ref)}
                        className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                  <div>
                    <span className="font-semibold text-slate-700">Dukungan Empiris: </span>
                    <span className="text-slate-600">{ref.keyFinding}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Keterbatasan: </span>
                    <span className="text-slate-600">{ref.limitation}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Candidate Research Gaps */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Matriks Kandidat Research Gap
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Mempertemukan bukti pendukung dan bukti pembanding untuk merumuskan kontribusi riset yang terukur.
            </p>
          </div>
          <span className="text-xs font-medium text-amber-700">
            ANALISIS · KEBARUAN BERSIFAT TENTATIF
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {RESEARCH_GAPS.map((gap, index) => (
            <div key={gap.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-700">GAP-0{index + 1}</span>
                <span aria-hidden="true">·</span>
                <span>{gap.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 font-medium">{gap.epistemicStatus}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">{gap.title}</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs leading-relaxed">
                <div>
                  <p className="font-semibold text-slate-800 mb-1">Bukti Pendukung</p>
                  <p className="text-slate-600">{gap.supportingEvidence}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-800 mb-1">Bukti Pembanding (Counter-Evidence)</p>
                  <p className="text-slate-600">{gap.counterEvidence}</p>
                </div>
                <div>
                  <p className="font-semibold text-blue-800 mb-1">Kontribusi Usulan Penelitian</p>
                  <p className="text-slate-700">{gap.proposedContribution}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Grounding Hub: Google Search & Google Maps (gemini-4-hydrogen) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Penelusuran Langsung Berbasis Grounding
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Verifikasi literatur terbaru melalui Google Search dan pemetaan lokasi riset kampus melalui Google Maps (gemini-4-hydrogen).
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setGroundingTab('search')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                groundingTab === 'search'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Google Search
            </button>
            <button
              type="button"
              onClick={() => setGroundingTab('maps')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                groundingTab === 'maps'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              Google Maps
            </button>
          </div>
        </div>

        <div className="p-6">
          {groundingTab === 'search' ? (
            <div className="space-y-4">
              <form onSubmit={handleRunSearchGrounding} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  aria-label="Kueri Google Search Grounding"
                  value={webQuery}
                  onChange={(e) => setWebQuery(e.target.value)}
                  placeholder="Masukkan topik literatur atau DOI yang ingin ditelusuri..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={webLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {webLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                  Cari via Google Search
                </button>
              </form>

              {webError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {webError}
                </p>
              )}

              {webResult && (
                <div className="space-y-4 pt-2">
                  <div className="prose-academic text-sm bg-slate-50 border border-slate-200 rounded-lg p-5">
                    <ReactMarkdown>{webResult.text}</ReactMarkdown>
                  </div>
                  {webResult.sources.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-700">
                        Tautan Sumber Google Search ({webResult.sources.length})
                      </h3>
                      <ul className="space-y-1.5">
                        {webResult.sources.map((src, i) => (
                          <li key={`${src.uri}-${i}`} className="text-xs">
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
                            >
                              {src.title}
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600">Titik Referensi Lokasi:</span>
                {CAMPUS_CITY_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setSelectedCity(preset);
                      setCustomCoords(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      !customCoords && selectedCity.label === preset.label
                        ? 'bg-blue-50 border-blue-300 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Gunakan GPS Peramban
                </button>
              </div>

              <form onSubmit={handleRunMapsGrounding} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  aria-label="Kueri Google Maps Grounding"
                  value={mapsQuery}
                  onChange={(e) => setMapsQuery(e.target.value)}
                  placeholder="Cari perpustakaan kampus, lab Sistem Informasi, atau lokasi sampling responden..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={mapsLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {mapsLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  Cari Lokasi via Maps
                </button>
              </form>

              {mapsError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {mapsError}
                </p>
              )}

              {mapsResult && (
                <div className="space-y-4 pt-2">
                  <div className="prose-academic text-sm bg-slate-50 border border-slate-200 rounded-lg p-5">
                    <ReactMarkdown>{mapsResult.text}</ReactMarkdown>
                  </div>
                  {mapsResult.places.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-700">
                        Tautan Lokasi Google Maps ({mapsResult.places.length})
                      </h3>
                      <ul className="space-y-1.5">
                        {mapsResult.places.map((place, i) => (
                          <li key={`${place.uri}-${i}`} className="text-xs">
                            <a
                              href={place.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
                            >
                              {place.title}
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
