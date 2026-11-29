import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Film, Image as ImageIcon, Loader2, ScanSearch, Upload } from 'lucide-react';

const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'] as const;
const IMAGE_SIZES = ['1K', '2K', '4K'] as const;

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      resolve({ base64, mimeType: file.type || 'application/octet-stream', dataUrl });
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export function MediaStudioView() {
  const [activeStudio, setActiveStudio] = useState<'analyze' | 'image' | 'video'>('analyze');
  const [previewImgFailed, setPreviewImgFailed] = useState(false);

  // 1. Analyze Images & Videos (gemini-4-neon)
  const [analyzeModel, setAnalyzeModel] = useState<'gemini-4-neon' | 'gemini-4-hydrogen'>('gemini-4-neon');
  const [analyzeFile, setAnalyzeFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    dataUrl: string;
  } | null>(null);
  const [analyzePrompt, setAnalyzePrompt] = useState(
    'Analisis konten visual atau video ini untuk penelitian mahasiswa Sistem Informasi: identifikasi variabel, hubungan antar-konstruk, temuan utama, dan potensi kesalahan metodologis.'
  );
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeOutput, setAnalyzeOutput] = useState('');

  // 2. Generate & Edit Images (gemini-nano-banana-2.1 & gemini-3-pro-image)
  const [imageModel, setImageModel] = useState<'gemini-nano-banana-2.1' | 'gemini-3-pro-image'>(
    'gemini-nano-banana-2.1'
  );
  const [imageSize, setImageSize] = useState<(typeof IMAGE_SIZES)[number]>('1K');
  const [imageAspect, setImageAspect] = useState<(typeof ASPECT_RATIOS)[number]>('16:9');
  const [imagePrompt, setImagePrompt] = useState(
    'Clean editorial architectural infographic illustration of a human-supervised multi-agent academic research workflow on a crisp white studio desk, cobalt blue and slate accents, minimalist modern academic aesthetic'
  );
  const [editSourceImage, setEditSourceImage] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    dataUrl: string;
  } | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<{ url: string; caption: string } | null>(null);

  // 3. Video Generation & Image-to-Video Animation (gemini-omni-1.2-flash Interactions API)
  const [videoMode, setVideoMode] = useState<'text' | 'animate'>('text');
  const [videoAspect, setVideoAspect] = useState<'16:9' | '9:16'>('16:9');
  const [videoPrompt, setVideoPrompt] = useState(
    'Slow architectural camera pan across a sunlit university information systems research studio with clean data charts and frosted glass diagrams, calm documentary style'
  );
  const [videoSourceImage, setVideoSourceImage] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    dataUrl: string;
  } | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const handleAnalyzeFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await fileToBase64(file);
      setAnalyzeFile({ name: file.name, ...parsed });
      setAnalyzeError(null);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Gagal memuat berkas.');
    }
  };

  const handleRunMediaAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analyzeFile) {
      setAnalyzeError('Unggah gambar (diagram/grafik) atau berkas video terlebih dahulu.');
      return;
    }
    setAnalyzeLoading(true);
    setAnalyzeError(null);
    try {
      const res = await fetch('/api/gemini/analyze-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data: analyzeFile.base64,
          mimeType: analyzeFile.mimeType,
          prompt: analyzePrompt,
          model: analyzeModel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analisis media gagal.');
      }
      setAnalyzeOutput(data.text || '');
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Analisis media gagal.');
    } finally {
      setAnalyzeLoading(false);
    }
  };

  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await fileToBase64(file);
      setEditSourceImage({ name: file.name, ...parsed });
      setImageError(null);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Gagal memuat gambar sumber.');
    }
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) {
      setImageError('Prompt visual wajib diisi.');
      return;
    }
    setImageLoading(true);
    setImageError(null);
    try {
      const res = await fetch('/api/gemini/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt.trim(),
          model: imageModel,
          aspectRatio: imageAspect,
          imageSize,
          sourceImageBase64: editSourceImage?.base64,
          sourceImageMimeType: editSourceImage?.mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Pembuatan gambar gagal.');
      }
      setGeneratedImage({ url: data.imageUrl, caption: data.caption || '' });
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Pembuatan gambar gagal.');
    } finally {
      setImageLoading(false);
    }
  };

  const handleVideoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await fileToBase64(file);
      setVideoSourceImage({ name: file.name, ...parsed });
      setVideoError(null);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Gagal memuat gambar awal.');
    }
  };

  const handleGenerateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoPrompt.trim()) {
      setVideoError('Prompt skenario video wajib diisi.');
      return;
    }
    if (videoMode === 'animate' && !videoSourceImage) {
      setVideoError('Unggah gambar awal yang ingin dianimasikan menjadi video.');
      return;
    }
    setVideoLoading(true);
    setVideoError(null);
    try {
      const res = await fetch('/api/gemini/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt.trim(),
          aspectRatio: videoAspect,
          duration: '6s',
          sourceImageBase64: videoMode === 'animate' ? videoSourceImage?.base64 : undefined,
          sourceImageMimeType: videoMode === 'animate' ? videoSourceImage?.mimeType : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Pembuatan video gagal.');
      }
      setGeneratedVideoUrl(data.videoUrl);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Pembuatan video gagal.');
    } finally {
      setVideoLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveStudio('analyze')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeStudio === 'analyze'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ScanSearch className="w-3.5 h-3.5" />
            Analisis Gambar &amp; Video
          </button>
          <button
            type="button"
            onClick={() => setActiveStudio('image')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeStudio === 'image'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Buat &amp; Edit Ilustrasi (1K–4K)
          </button>
          <button
            type="button"
            onClick={() => setActiveStudio('video')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeStudio === 'video'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Video &amp; Animasi Gambar
          </button>
        </div>
      </div>

      {/* STUDIO 1: Analyze Image & Video */}
      {activeStudio === 'analyze' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleRunMediaAnalysis}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Analisis Gambar &amp; Video Penelitian (Gemini 4 Neon)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Unggah diagram kerangka konseptual, tangkapan layar output SmartPLS/SPSS, atau video presentasi riset untuk diekstrak temuan kuncinya.
              </p>
            </div>

            <div>
              <label htmlFor="analyze-model" className="block text-xs font-medium text-slate-700 mb-1">
                Model Pemahaman Multimodal
              </label>
              <select
                id="analyze-model"
                value={analyzeModel}
                onChange={(e) => setAnalyzeModel(e.target.value as 'gemini-4-neon' | 'gemini-4-hydrogen')}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="gemini-4-neon">gemini-4-neon (Presisi Multimodal Tinggi)</option>
                <option value="gemini-4-hydrogen">gemini-4-hydrogen (Standar Cepat)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Unggah Gambar atau Video
              </span>
              <label className="flex flex-col items-center justify-center p-5 border border-dashed border-slate-300 hover:border-blue-500 rounded-lg bg-slate-50 cursor-pointer text-center transition-colors">
                <Upload className="w-5 h-5 text-slate-500 mb-1.5" />
                <span className="text-xs font-medium text-slate-800">
                  {analyzeFile ? analyzeFile.name : 'Pilih berkas gambar (.png, .jpg, .webp) atau video (.mp4, .webm)'}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleAnalyzeFileSelect}
                  className="sr-only"
                />
              </label>
            </div>

            {analyzeFile && (
              <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {analyzeFile.mimeType.startsWith('video/') ? (
                  <video src={analyzeFile.dataUrl} controls className="w-full max-h-56 object-contain" />
                ) : (
                  <img
                    src={analyzeFile.dataUrl}
                    alt={`Pratinjau ${analyzeFile.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-56 object-contain"
                  />
                )}
              </div>
            )}

            <div>
              <label htmlFor="analyze-prompt" className="block text-xs font-medium text-slate-700 mb-1">
                Instruksi Analisis
              </label>
              <textarea
                id="analyze-prompt"
                rows={3}
                value={analyzePrompt}
                onChange={(e) => setAnalyzePrompt(e.target.value)}
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {analyzeError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {analyzeError}
              </p>
            )}

            <button
              type="submit"
              disabled={analyzeLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {analyzeLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ScanSearch className="w-4 h-4" />
              )}
              Analisis Konten Media
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Hasil Ekstraksi &amp; Evaluasi</h3>
            {analyzeOutput ? (
              <div className="prose-academic text-sm">
                <ReactMarkdown>{analyzeOutput}</ReactMarkdown>
              </div>
            ) : (
              <div className="space-y-4">
                {!previewImgFailed ? (
                  <img
                    src="/src/assets/images/studio_multimodal_preview_1795957790887.jpg"
                    alt="Pratinjau instrumen optik dan kalibrasi laboratorium riset"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewImgFailed(true)}
                    className="w-full h-52 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="w-full h-52 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                    Pratinjau Studio Analisis Multimodal
                  </div>
                )}
                <p className="text-xs text-slate-600 leading-relaxed">
                  Unggah gambar diagram model struktural (TTF/UTAUT), hasil regresi/Kruskal-Wallis, atau rekaman video presentasi seminar proposal untuk mendapatkan rangkuman terstruktur dan catatan evaluasi metodologis.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STUDIO 2: Generate & Edit Images (1K/2K/4K & 8 Aspect Ratios) */}
      {activeStudio === 'image' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateImage}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Pembuat &amp; Editor Ilustrasi Ilmiah
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Buat gambar baru atau sunting gambar unggahan menggunakan gemini-nano-banana-2.1 dan gemini-3-pro-image dengan kontrol resolusi serta rasio aspek penuh.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="img-model" className="block text-xs font-medium text-slate-700 mb-1">
                  Model Gambar
                </label>
                <select
                  id="img-model"
                  value={imageModel}
                  onChange={(e) =>
                    setImageModel(e.target.value as 'gemini-nano-banana-2.1' | 'gemini-3-pro-image')
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="gemini-nano-banana-2.1">gemini-nano-banana-2.1 (Umum &amp; Edit)</option>
                  <option value="gemini-3-pro-image">gemini-3-pro-image (Kualitas Studio)</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Resolusi Gambar
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {IMAGE_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setImageSize(sz)}
                      className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                        imageSize === sz
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Rasio Aspek (8 Pilihan)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {ASPECT_RATIOS.map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setImageAspect(ar)}
                    className={`py-1.5 text-xs font-mono font-medium rounded-md border transition-colors cursor-pointer ${
                      imageAspect === ar
                        ? 'bg-blue-50 border-blue-400 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Gambar Sumber untuk Diedit (Opsional)
              </span>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {editSourceImage ? editSourceImage.name : 'Unggah Gambar untuk Diedit'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditImageUpload}
                    className="sr-only"
                  />
                </label>
                {editSourceImage && (
                  <button
                    type="button"
                    onClick={() => setEditSourceImage(null)}
                    className="text-xs text-red-700 hover:underline cursor-pointer"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="img-prompt" className="block text-xs font-medium text-slate-700 mb-1">
                Prompt Pembuatan / Penyuntingan Visual
              </label>
              <textarea
                id="img-prompt"
                rows={4}
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {imageError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {imageError}
              </p>
            )}

            <button
              type="submit"
              disabled={imageLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {imageLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImageIcon className="w-4 h-4" />
              )}
              {editSourceImage ? 'Edit Gambar Sekarang' : `Buat Gambar (${imageSize} · ${imageAspect})`}
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Keluaran Ilustrasi</h3>
            {generatedImage ? (
              <div className="space-y-3">
                <img
                  src={generatedImage.url}
                  alt="Ilustrasi ilmiah hasil pembuatan Gemini"
                  referrerPolicy="no-referrer"
                  className="w-full rounded-lg border border-slate-200 object-contain max-h-[420px] bg-slate-50"
                />
                {generatedImage.caption && (
                  <p className="text-xs text-slate-600">{generatedImage.caption}</p>
                )}
              </div>
            ) : (
              <div className="h-72 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs font-medium text-slate-700">
                  Belum ada gambar yang dihasilkan pada sesi ini
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Konfigurasi aktif: <span className="font-mono">{imageModel}</span> · {imageSize} · {imageAspect}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STUDIO 3: Text-to-Video & Animate Image (gemini-omni-1.2-flash Interactions API) */}
      {activeStudio === 'video' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateVideo}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Generator Video &amp; Animasi Gambar (Gemini Omni 1.2 Flash)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Menggunakan Interactions API (gemini-omni-1.2-flash) untuk membuat video presentasi dari teks atau menganimasikan foto/diagram menjadi video.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setVideoMode('text')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  videoMode === 'text'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Teks ke Video
              </button>
              <button
                type="button"
                onClick={() => setVideoMode('animate')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  videoMode === 'animate'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Animasikan Gambar ke Video
              </button>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Rasio Aspek Video
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['16:9', '9:16'] as const).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setVideoAspect(ar)}
                    className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                      videoAspect === ar
                        ? 'bg-blue-50 border-blue-400 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {ar === '16:9' ? '16:9 Lanskap' : '9:16 Potret'}
                  </button>
                ))}
              </div>
            </div>

            {videoMode === 'animate' && (
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Unggah Frame Awal (Gambar) *
                </span>
                <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-slate-300 hover:border-blue-500 rounded-lg bg-slate-50 cursor-pointer text-xs font-medium text-slate-700">
                  <Upload className="w-4 h-4" />
                  {videoSourceImage ? videoSourceImage.name : 'Pilih foto atau diagram untuk dianimasikan'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleVideoImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            )}

            <div>
              <label htmlFor="video-prompt" className="block text-xs font-medium text-slate-700 mb-1">
                Deskripsi Gerakan &amp; Adegan Video
              </label>
              <textarea
                id="video-prompt"
                rows={4}
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {videoError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {videoError}
              </p>
            )}

            <button
              type="submit"
              disabled={videoLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {videoLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Film className="w-4 h-4" />
              )}
              {videoMode === 'animate'
                ? `Animasikan Gambar (${videoAspect})`
                : `Buat Video (${videoAspect})`}
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Pemutar Video Hasil</h3>
            {generatedVideoUrl ? (
              <video
                src={generatedVideoUrl}
                controls
                className="w-full rounded-lg border border-slate-200 bg-slate-950 max-h-[420px]"
              />
            ) : (
              <div className="h-72 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <Film className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs font-medium text-slate-700">
                  Video presentasi hasil Interactions API akan diputar di sini
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Model: <span className="font-mono">gemini-omni-1.2-flash</span> · Rasio {videoAspect}
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
