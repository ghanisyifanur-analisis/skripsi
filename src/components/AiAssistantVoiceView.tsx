import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  FileAudio,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Upload,
} from 'lucide-react';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  model: string;
  content: string;
}

interface AiAssistantVoiceViewProps {
  messages: ChatTurn[];
  isAuthenticated: boolean;
  onAppendMessage: (turn: Omit<ChatTurn, 'id'>) => Promise<void>;
}

const CHAT_MODELS = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen — Riset Umum',
    hint: 'Seimbang untuk sintesis literatur, variabel, dan konsultasi umum.',
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite — Respons Kilat',
    hint: 'Latensi rendah untuk ringkasan cepat, cek istilah, dan draf singkat.',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon — Tugas Interaktif Kompleks',
    hint: 'Analisis lintas-sumber, pemodelan SEM/Python, dan desain eksperimen kompleks.',
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon — High Thinking Mode',
    hint: 'Penalaran mendalam (ThinkingLevel.HIGH) untuk audit metodologi dan pembuktian.',
  },
] as const;

const PERSONAS = [
  { id: 'supervisor', label: 'Supervisor Riset SI' },
  { id: 'methodologist', label: 'Metodolog Kuantitatif' },
  { id: 'reviewer', label: 'Auditor Bukti & Etika' },
  { id: 'fast_helper', label: 'Asisten Kilat' },
] as const;

const QUICK_PROMPTS = [
  'Bantu buat 5 item kuesioner Likert skala 5 poin untuk variabel VER_LIT (Disiplin Verifikasi & Literasi AI).',
  'Bagaimana mencegah Common Method Bias pada Studi 1 (survei PLS-SEM)?',
  'Evaluasi risiko halusinasi sitasi pada kelompok Single-Turn Chatbot vs Multi-Agent Terawasi.',
];

function float32ToPcm16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64Pcm24kToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(bytes.byteLength / 2);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = view.getInt16(i * 2, true) / 32768;
  }
  return samples;
}

export function AiAssistantVoiceView({
  messages,
  isAuthenticated,
  onAppendMessage,
}: AiAssistantVoiceViewProps) {
  const [activeTool, setActiveTool] = useState<'chat' | 'live' | 'transcribe'>('chat');

  // Chat state
  const [selectedModel, setSelectedModel] = useState<string>('gemini-4-hydrogen');
  const [persona, setPersona] = useState<string>('supervisor');
  const [highThinking, setHighThinking] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Live API Voice state
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<Array<{ speaker: string; text: string }>>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const isLiveRef = useRef<boolean>(false);

  // Audio Transcription state (gemini-3.5-transcribe)
  const [isRecording, setIsRecording] = useState(false);
  const [transcribeLoading, setTranscribeLoading] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);
  const [transcriptText, setTranscriptText] = useState('');
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, []);

  const handleSendChat = async (promptOverride?: string) => {
    const text = (promptOverride ?? chatInput).trim();
    if (!text || chatLoading) return;

    setChatError(null);
    setChatInput('');
    const effectiveModel = highThinking ? 'gemini-4-carbon' : selectedModel;

    await onAppendMessage({
      role: 'user',
      model: effectiveModel,
      content: text,
    });

    setChatLoading(true);
    try {
      const historyPayload = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: text },
      ];

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          model: effectiveModel,
          persona,
          highThinking,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menerima respons dari Gemini.');
      }

      await onAppendMessage({
        role: 'assistant',
        model: data.model || effectiveModel,
        content: data.text || '(Respons kosong)',
      });
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Terjadi galat saat memanggil Gemini.');
    } finally {
      setChatLoading(false);
    }
  };

  // --- Live API Voice (gemini-3.8-live) ---
  const stopLiveSession = () => {
    isLiveRef.current = false;
    setLiveStatus('idle');

    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => undefined);
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => undefined);
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const startLiveSession = async () => {
    setLiveError(null);
    setLiveStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
      wsRef.current = ws;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      ws.onopen = () => {
        isLiveRef.current = true;
        setLiveStatus('connected');

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (!isLiveRef.current || ws.readyState !== WebSocket.OPEN) return;
          const channelData = event.inputBuffer.getChannelData(0);
          const base64Audio = float32ToPcm16Base64(channelData);
          ws.send(JSON.stringify({ audio: base64Audio }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            audio?: string;
            inputTranscript?: string;
            outputTranscript?: string;
            interrupted?: boolean;
            error?: string;
          };

          if (msg.error) {
            setLiveError(msg.error);
            stopLiveSession();
            return;
          }

          if (msg.interrupted) {
            for (const src of activeSourcesRef.current) {
              try {
                src.stop();
              } catch {
                // Ignore
              }
            }
            activeSourcesRef.current = [];
            nextStartTimeRef.current = outputCtx.currentTime;
          }

          if (msg.audio) {
            const float32 = base64Pcm24kToFloat32(msg.audio);
            const buffer = outputCtx.createBuffer(1, float32.length, 24000);
            buffer.getChannelData(0).set(float32);
            const srcNode = outputCtx.createBufferSource();
            srcNode.buffer = buffer;
            srcNode.connect(outputCtx.destination);

            const now = outputCtx.currentTime;
            const startAt = Math.max(now, nextStartTimeRef.current);
            srcNode.start(startAt);
            nextStartTimeRef.current = startAt + buffer.duration;
            activeSourcesRef.current.push(srcNode);
            srcNode.onended = () => {
              activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== srcNode);
            };
          }

          if (msg.inputTranscript) {
            setLiveTranscripts((prev) => [
              ...prev,
              { speaker: 'Mahasiswa', text: msg.inputTranscript! },
            ]);
          }
          if (msg.outputTranscript) {
            setLiveTranscripts((prev) => [
              ...prev,
              { speaker: 'Mentor Suara', text: msg.outputTranscript! },
            ]);
          }
        } catch {
          // Ignore malformed ws messages
        }
      };

      ws.onerror = () => {
        setLiveError('Koneksi WebSocket Live API terputus. Periksa mikrofon dan jaringan Anda.');
        stopLiveSession();
      };

      ws.onclose = () => {
        if (isLiveRef.current) {
          stopLiveSession();
        }
      };
    } catch (err) {
      setLiveError(
        err instanceof Error
          ? `Tidak dapat mengakses mikrofon: ${err.message}`
          : 'Gagal memulai sesi suara real-time.'
      );
      stopLiveSession();
    }
  };

  // --- Audio Transcription (gemini-3.5-transcribe) ---
  const sendAudioForTranscription = async (blob: Blob, label: string) => {
    setTranscribeLoading(true);
    setTranscribeError(null);
    setAudioFileName(label);

    try {
      const base64Audio = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Gagal membaca berkas audio.'));
        reader.readAsDataURL(blob);
      });

      const res = await fetch('/api/gemini/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Audio,
          mimeType: blob.type || 'audio/webm',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mentranskripsi audio.');
      }
      setTranscriptText(data.transcript || '');
    } catch (err) {
      setTranscribeError(err instanceof Error ? err.message : 'Transkripsi audio gagal.');
    } finally {
      setTranscribeLoading(false);
    }
  };

  const toggleMicRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    setTranscribeError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        void sendAudioForTranscription(blob, 'Rekaman Mikrofon');
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      setTranscribeError(
        err instanceof Error ? `Akses mikrofon ditolak: ${err.message}` : 'Gagal merekam audio.'
      );
    }
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void sendAudioForTranscription(file, file.name);
  };

  return (
    <div className="space-y-6">
      {/* Tool Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTool('chat')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'chat'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chat Multi-Agen &amp; High Thinking
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('live')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'live'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Percakapan Suara Real-Time (Live API)
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('transcribe')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'transcribe'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Transkripsi Audio Riset
          </button>
        </div>

        {!isAuthenticated && (
          <span className="text-xs text-slate-500">
            Masuk dengan Google untuk menyimpan riwayat percakapan secara permanen.
          </span>
        )}
      </div>

      {/* PANEL 1: Multi-Turn Chat & High Thinking */}
      {activeTool === 'chat' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          {/* Model & Persona Controls */}
          <div className="p-5 border-b border-slate-200 bg-slate-50/70 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-5">
              <label htmlFor="chat-model-select" className="block text-xs font-medium text-slate-700 mb-1">
                Model Gemini
              </label>
              <select
                id="chat-model-select"
                value={highThinking ? 'gemini-4-carbon' : selectedModel}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedModel(val);
                  setHighThinking(val === 'gemini-4-carbon');
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {CHAT_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4">
              <label htmlFor="chat-persona-select" className="block text-xs font-medium text-slate-700 mb-1">
                Peran Agen (System Instruction)
              </label>
              <select
                id="chat-persona-select"
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {PERSONAS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-2 py-1.5">
              <label
                htmlFor="high-thinking-toggle"
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none"
              >
                <input
                  id="high-thinking-toggle"
                  type="checkbox"
                  checked={highThinking}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setHighThinking(checked);
                    if (checked) {
                      setSelectedModel('gemini-4-carbon');
                    } else if (selectedModel === 'gemini-4-carbon') {
                      setSelectedModel('gemini-4-hydrogen');
                    }
                  }}
                  className="w-4 h-4 accent-blue-700 rounded"
                />
                Mode High Thinking (Carbon)
              </label>
            </div>
          </div>

          {/* Scrollable Thread */}
          <div className="p-6 space-y-5 min-h-[360px] max-h-[520px] overflow-y-auto">
            {messages.length === 0 ? (
              <div className="space-y-4 py-4">
                <p className="text-sm text-slate-600">
                  Mulai diskusi riset multi-putaran dengan peran agen terpilih. Riwayat percakapan
                  dipertahankan setiap giliran.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void handleSendChat(q)}
                      className="text-left p-3.5 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors leading-relaxed cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex flex-col ${
                    turn.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="text-[11px] text-slate-500 mb-1 font-mono">
                    {turn.role === 'user' ? 'Mahasiswa Peneliti' : `Agen · ${turn.model}`}
                  </div>
                  <div
                    className={`max-w-3xl rounded-xl px-4 py-3 text-sm ${
                      turn.role === 'user'
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 prose-academic'
                    }`}
                  >
                    {turn.role === 'user' ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{turn.content}</p>
                    ) : (
                      <ReactMarkdown>{turn.content}</ReactMarkdown>
                    )}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                Menyusun analisis penelitian...
              </div>
            )}

            {chatError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {chatError}
              </p>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendChat();
            }}
            className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
          >
            <input
              type="text"
              aria-label="Ketik pertanyaan penelitian"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tanyakan instrumen TTF/UTAUT, revisi hipotesis, kode Python, atau audit validitas..."
              className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Kirim
            </button>
          </form>
        </section>
      )}

      {/* PANEL 2: Real-Time Voice Conversation (gemini-3.8-live) */}
      {activeTool === 'live' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Mentor Suara Riset Real-Time (Gemini 3.8 Live)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Diskusi suara dua arah latensi rendah untuk latihan sidang proposal, klarifikasi variabel X–Y, dan refleksi metode (16kHz input / 24kHz output PCM).
              </p>
            </div>
            <div className="shrink-0">
              {liveStatus === 'idle' ? (
                <button
                  type="button"
                  onClick={() => void startLiveSession()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  Mulai Sesi Suara Live
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopLiveSession}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  Akhiri Sesi Suara
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            {liveStatus === 'connected' && (
              <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
            )}
            <span>
              Status koneksi:{' '}
              <strong className="text-slate-900">
                {liveStatus === 'idle'
                  ? 'Siap memulai (mikrofon nonaktif)'
                  : liveStatus === 'connecting'
                    ? 'Menghubungkan ke Gemini 3.8 Live...'
                    : 'Terhubung — silakan berbicara ke mikrofon'}
              </strong>
            </span>
          </div>

          {liveError && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {liveError}
            </p>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 min-h-[220px] max-h-[360px] overflow-y-auto space-y-3">
            {liveTranscripts.length === 0 ? (
              <p className="text-xs text-slate-500">
                Transkrip percakapan real-time akan muncul di sini setelah sesi suara dimulai.
              </p>
            ) : (
              liveTranscripts.map((entry, idx) => (
                <div key={idx} className="text-xs leading-relaxed">
                  <span className="font-semibold text-slate-900">{entry.speaker}: </span>
                  <span className="text-slate-700">{entry.text}</span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* PANEL 3: Audio Transcription (gemini-3.5-transcribe) */}
      {activeTool === 'transcribe' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Transkripsi Audio Wawancara &amp; Catatan Riset (Gemini 3.5 Transcribe)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Rekam langsung dari mikrofon atau unggah berkas audio (.mp3, .wav, .webm, .m4a) untuk ditranskripsikan ke teks akademik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void toggleMicRecording()}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isRecording
                  ? 'bg-red-700 hover:bg-red-800 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isRecording ? 'Hentikan & Transkripsi' : 'Rekam via Mikrofon'}
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap">
              <Upload className="w-4 h-4" />
              Unggah Berkas Audio
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioFileUpload}
                className="sr-only"
              />
            </label>

            {audioFileName && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono">
                <FileAudio className="w-4 h-4 text-slate-400" />
                {audioFileName}
              </span>
            )}
          </div>

          {transcribeLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
              Mentranskripsikan audio menggunakan gemini-3.5-transcribe...
            </div>
          )}

          {transcribeError && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {transcribeError}
            </p>
          )}

          <div>
            <label htmlFor="transcript-output" className="block text-xs font-medium text-slate-700 mb-1.5">
              Hasil Transkripsi
            </label>
            <textarea
              id="transcript-output"
              rows={8}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Hasil transkripsi wawancara responden atau catatan suara penelitian akan tampil di sini..."
              className="w-full p-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {transcriptText.trim() && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setChatInput(`Ringkas dan ekstrak tema penelitian SI dari transkrip berikut:\n\n${transcriptText}`);
                  setActiveTool('chat');
                }}
                className="px-4 py-2 text-xs font-medium text-blue-700 border border-blue-200 hover:bg-blue-50 rounded-lg cursor-pointer"
              >
                Kirim Transkrip ke Chat Analisis →
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
