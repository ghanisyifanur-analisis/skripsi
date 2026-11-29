import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { Modality, ThinkingLevel, type LiveServerMessage } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { getGeminiClient, formatGeminiError } from './src/lib/gemini.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createUserAuditNote,
  createUserExperimentLog,
  createUserReference,
  deleteUserExperimentLog,
  deleteUserReference,
  getUserAuditNotes,
  getUserChatMessages,
  getUserChecklist,
  getUserExperimentLogs,
  getUserReferences,
  saveUserChatMessage,
  upsertChecklistItem,
} from './src/db/queries.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CHAT_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
]);

const ALLOWED_IMAGE_MODELS = new Set([
  'gemini-nano-banana-2.1',
  'gemini-3-pro-image',
  'gemini-3.1-flash-lite-image',
]);

const ALLOWED_ASPECT_RATIOS = new Set([
  '1:1',
  '2:3',
  '3:2',
  '3:4',
  '4:3',
  '9:16',
  '16:9',
  '21:9',
]);

const ALLOWED_IMAGE_SIZES = new Set(['1K', '2K', '4K']);

const AGENT_SYSTEM_INSTRUCTIONS: Record<string, string> = {
  supervisor:
    'Anda adalah Supervisor Riset Sistem Informasi di Studio RisetSI. Bantu mahasiswa menganalisis topik "Penggunaan AI Agents untuk Meningkatkan Efisiensi Penelitian Mahasiswa Sistem Informasi". Selalu pisahkan FAKTA TERVERIFIKASI, ANALISIS, dan ASUMSI. Jangan pernah mengarang referensi atau DOI palsu. Jawab dalam bahasa Indonesia akademik yang ringkas dan terstruktur.',
  methodologist:
    'Anda adalah Metodolog Kuantitatif Sistem Informasi (ahli PLS-SEM, Hybrid SEM-ANN, TTF, UTAUT, dan kuasi-eksperimen). Bantu mahasiswa merancang instrumen, pencegahan Common Method Bias, uji Kruskal-Wallis, ANCOVA, dan pipeline Python anti-leakage. Jawab dalam bahasa Indonesia.',
  reviewer:
    'Anda adalah Evidence & Safety Reviewer akademik independen. Audit argumen, validitas sumber, risiko halusinasi, privasi data, dan integritas akademik mahasiswa dengan peringkat keparahan TINGGI / SEDANG / RENDAH serta rekomendasi perbaikan konkret.',
  fast_helper:
    'Anda adalah Asisten Kilat RisetSI (latensi rendah). Berikan jawaban langsung, padat, dan praktis dalam bahasa Indonesia untuk pertanyaan cepat mahasiswa Sistem Informasi.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  // --- Authenticated Cloud SQL Persistence Endpoints ---
  app.get('/api/workspace', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const sessionId = typeof req.query.sessionId === 'string' ? req.query.sessionId : 'default';
      const [references, experimentLogs, checklist, auditNotes, chatHistory] = await Promise.all([
        getUserReferences(userId),
        getUserExperimentLogs(userId),
        getUserChecklist(userId),
        getUserAuditNotes(userId),
        getUserChatMessages(userId, sessionId),
      ]);

      res.json({
        user: req.dbUser,
        references,
        experimentLogs,
        checklist,
        auditNotes,
        chatHistory,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memuat data ruang kerja.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/references', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { authors, year, title, venue, doi, cluster, sourceType, keyFinding, limitation, verifiedFullText } =
        req.body ?? {};
      if (!authors || !title || !venue || !doi || !year) {
        return res.status(400).json({ error: 'Penulis, tahun, judul, jurnal/venue, dan DOI wajib diisi.' });
      }
      const created = await createUserReference(req.dbUser!.id, {
        authors: String(authors).trim(),
        year: Number(year),
        title: String(title).trim(),
        venue: String(venue).trim(),
        doi: String(doi).trim().replace(/^https?:\/\/doi\.org\//i, ''),
        cluster: String(cluster || 'Kerangka Teori Sistem Informasi'),
        sourceType: String(sourceType || 'Jurnal Peer-Reviewed'),
        keyFinding: String(keyFinding || 'Ringkasan temuan utama ditambahkan peneliti.').trim(),
        limitation: String(limitation || 'Memerlukan audit naskah penuh.').trim(),
        verifiedFullText: Boolean(verifiedFullText),
      });
      res.status(201).json(created);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan referensi.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/references/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'ID referensi tidak valid.' });
      }
      const deleted = await deleteUserReference(req.dbUser!.id, id);
      if (!deleted) {
        return res.status(404).json({ error: 'Referensi tidak ditemukan.' });
      }
      res.json({ deleted: true, id });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menghapus referensi.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/experiments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      if (!body.participantCode || !body.studyGroup) {
        return res.status(400).json({ error: 'Kode partisipan dan kelompok eksperimen wajib diisi.' });
      }
      const created = await createUserExperimentLog(req.dbUser!.id, {
        participantCode: String(body.participantCode).trim(),
        studyGroup: String(body.studyGroup),
        baselineGpa: Number(body.baselineGpa ?? 3.5),
        ttfScore: Number(body.ttfScore ?? 4.0),
        peScore: Number(body.peScore ?? 4.0),
        eeScore: Number(body.eeScore ?? 4.0),
        trustScore: Number(body.trustScore ?? 4.0),
        verLitScore: Number(body.verLitScore ?? 4.0),
        completionMinutes: Number(body.completionMinutes ?? 75),
        verifiedCitationRatio: Number(body.verifiedCitationRatio ?? 0.9),
        blindQualityScore: Number(body.blindQualityScore ?? 80),
        notes: body.notes ? String(body.notes).trim() : undefined,
      });
      res.status(201).json(created);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan log eksperimen.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/experiments/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'ID log tidak valid.' });
      }
      const deleted = await deleteUserExperimentLog(req.dbUser!.id, id);
      if (!deleted) {
        return res.status(404).json({ error: 'Log eksperimen tidak ditemukan.' });
      }
      res.json({ deleted: true, id });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menghapus log eksperimen.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/checklist/:itemKey', requireAuth, async (req: AuthRequest, res) => {
    try {
      const itemKey = String(req.params.itemKey).trim();
      const checked = Boolean(req.body?.checked);
      if (!itemKey) {
        return res.status(400).json({ error: 'Kunci item checklist tidak valid.' });
      }
      const updated = await upsertChecklistItem(req.dbUser!.id, itemKey, checked);
      res.json(updated);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memperbarui checklist.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/audits', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { severity, title, impact, mitigation } = req.body ?? {};
      if (!severity || !title || !impact || !mitigation) {
        return res.status(400).json({ error: 'Semua kolom temuan audit wajib diisi.' });
      }
      const created = await createUserAuditNote(req.dbUser!.id, {
        severity: String(severity),
        title: String(title).trim(),
        impact: String(impact).trim(),
        mitigation: String(mitigation).trim(),
      });
      res.status(201).json(created);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan temuan audit.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/chat/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { sessionId, role, model, content } = req.body ?? {};
      if (!role || !content) {
        return res.status(400).json({ error: 'Peran dan konten pesan wajib diisi.' });
      }
      const saved = await saveUserChatMessage(req.dbUser!.id, {
        sessionId: String(sessionId || 'default'),
        role: String(role),
        model: String(model || 'gemini-4-hydrogen'),
        content: String(content),
      });
      res.status(201).json(saved);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan pesan.';
      res.status(500).json({ error: message });
    }
  });

  // --- Server-Side Gemini API Routes ---

  // 1. Multi-turn Chat & High Thinking (gemini-4-hydrogen, gemini-3.1-flash-lite, gemini-4-neon, gemini-4-carbon)
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const {
        messages,
        model = 'gemini-4-hydrogen',
        persona = 'supervisor',
        highThinking = false,
      } = req.body ?? {};

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      }

      const selectedModel = ALLOWED_CHAT_MODELS.has(model) ? model : 'gemini-4-hydrogen';
      const ai = getGeminiClient();

      const contents = messages.map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));

      const systemInstruction =
        AGENT_SYSTEM_INSTRUCTIONS[persona] ?? AGENT_SYSTEM_INSTRUCTIONS.supervisor;

      const config: Record<string, unknown> = {
        systemInstruction,
      };

      // High Thinking strictly uses gemini-4-carbon with ThinkingLevel.HIGH and NO maxOutputTokens
      if (selectedModel === 'gemini-4-carbon' || highThinking) {
        config.thinkingConfig = {
          thinkingLevel: ThinkingLevel.HIGH,
        };
      }

      const finalModel = highThinking ? 'gemini-4-carbon' : selectedModel;

      const response = await ai.models.generateContent({
        model: finalModel,
        contents,
        config,
      });

      res.json({
        text: response.text ?? '',
        model: finalModel,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Google Search Grounding (gemini-4-hydrogen with googleSearch)
  app.post('/api/gemini/search', async (req, res) => {
    try {
      const { query } = req.body ?? {};
      if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'Kueri penelusuran literatur wajib diisi.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Cari literatur ilmiah, laporan, atau data terbaru terkait topik berikut untuk penelitian mahasiswa Sistem Informasi. Sertakan tautan dan DOI asli jika tersedia dari hasil penelusuran, tanpa mengarang sitasi:\n\n${query.trim()}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = chunks
        .filter((chunk) => chunk.web?.uri)
        .map((chunk) => ({
          title: chunk.web?.title || chunk.web?.uri || 'Sumber Web',
          uri: chunk.web?.uri || '',
        }));

      res.json({
        text: response.text ?? '',
        sources,
        model: 'gemini-4-hydrogen',
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Google Maps Grounding (gemini-4-hydrogen with googleMaps)
  app.post('/api/gemini/maps', async (req, res) => {
    try {
      const { query, latitude, longitude } = req.body ?? {};
      if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'Kueri lokasi penelitian wajib diisi.' });
      }

      const ai = getGeminiClient();
      const config: Record<string, unknown> = {
        tools: [{ googleMaps: {} }],
      };

      if (typeof latitude === 'number' && typeof longitude === 'number') {
        config.toolConfig = {
          retrievalConfig: {
            latLng: { latitude, longitude },
          },
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: query.trim(),
        config,
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const places = chunks
        .filter((chunk) => chunk.maps?.uri)
        .map((chunk) => ({
          title: chunk.maps?.title || 'Lokasi Google Maps',
          uri: chunk.maps?.uri || '',
        }));

      res.json({
        text: response.text ?? '',
        places,
        model: 'gemini-4-hydrogen',
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Analyze Image & Video Content (gemini-4-neon with optional fallback model)
  app.post('/api/gemini/analyze-media', async (req, res) => {
    try {
      const { base64Data, mimeType, prompt, model = 'gemini-4-neon' } = req.body ?? {};
      if (!base64Data || !mimeType) {
        return res.status(400).json({ error: 'Unggah berkas gambar atau video terlebih dahulu.' });
      }

      const selectedModel = model === 'gemini-4-hydrogen' ? 'gemini-4-hydrogen' : 'gemini-4-neon';
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: String(mimeType),
                data: String(base64Data),
              },
            },
            {
              text:
                String(prompt || '').trim() ||
                'Analisis gambar/video akademik ini secara rinci untuk penelitian mahasiswa Sistem Informasi: ekstrak temuan kunci, variabel, metrik, dan saran perbaikan metodologis dalam bahasa Indonesia.',
            },
          ],
        },
      });

      res.json({
        text: response.text ?? '',
        model: selectedModel,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 5. Audio Transcription (gemini-3.5-transcribe)
  app.post('/api/gemini/transcribe', async (req, res) => {
    try {
      const { base64Audio, mimeType = 'audio/webm', instruction } = req.body ?? {};
      if (!base64Audio) {
        return res.status(400).json({ error: 'Rekaman atau berkas audio tidak ditemukan.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: String(mimeType),
                data: String(base64Audio),
              },
            },
            {
              text:
                String(instruction || '').trim() ||
                'Transkripsikan audio catatan/wawancara penelitian ini secara akurat dan rapi dalam bahasa aslinya.',
            },
          ],
        },
      });

      res.json({
        transcript: response.text ?? '',
        model: 'gemini-3.5-transcribe',
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 6. Generate & Edit Images (gemini-nano-banana-2.1 / gemini-3-pro-image) with Size & Aspect Ratio
  app.post('/api/gemini/image', async (req, res) => {
    try {
      const {
        prompt,
        model = 'gemini-nano-banana-2.1',
        aspectRatio = '16:9',
        imageSize = '1K',
        sourceImageBase64,
        sourceImageMimeType,
      } = req.body ?? {};

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt deskripsi gambar wajib diisi.' });
      }

      const normalizedModel =
        model === 'gemini-3-pro-image-preview'
          ? 'gemini-3-pro-image'
          : ALLOWED_IMAGE_MODELS.has(model)
            ? model
            : 'gemini-nano-banana-2.1';

      const safeAspect = ALLOWED_ASPECT_RATIOS.has(aspectRatio) ? aspectRatio : '16:9';
      const safeSize = ALLOWED_IMAGE_SIZES.has(imageSize) ? imageSize : '1K';

      const ai = getGeminiClient();
      const parts: Array<Record<string, unknown>> = [];

      if (sourceImageBase64 && sourceImageMimeType) {
        parts.push({
          inlineData: {
            data: String(sourceImageBase64),
            mimeType: String(sourceImageMimeType),
          },
        });
      }

      parts.push({ text: prompt.trim() });

      const response = await ai.models.generateContent({
        model: normalizedModel,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: safeAspect,
            imageSize: safeSize,
          },
        },
      });

      let imageUrl: string | null = null;
      let caption = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          caption += part.text;
        }
      }

      if (!imageUrl) {
        return res.status(502).json({
          error: 'Model tidak mengembalikan data gambar. Coba perjelas prompt visual Anda.',
        });
      }

      res.json({
        imageUrl,
        caption: caption.trim(),
        model: normalizedModel,
        aspectRatio: safeAspect,
        imageSize: safeSize,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 7. Text-to-Video & Image-to-Video via Interactions API (gemini-omni-1.2-flash)
  app.post('/api/gemini/video', async (req, res) => {
    try {
      const {
        prompt,
        aspectRatio = '16:9',
        duration = '6s',
        sourceImageBase64,
        sourceImageMimeType,
      } = req.body ?? {};

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt video wajib diisi.' });
      }

      const safeAspect = aspectRatio === '9:16' ? '9:16' : '16:9';
      const safeDuration = typeof duration === 'string' && /^\d+s$/.test(duration) ? duration : '6s';

      const ai = getGeminiClient();

      const input =
        sourceImageBase64 && sourceImageMimeType
          ? [
              {
                type: 'image' as const,
                mime_type: String(sourceImageMimeType),
                data: String(sourceImageBase64),
              },
              {
                type: 'text' as const,
                text: prompt.trim(),
              },
            ]
          : prompt.trim();

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: safeAspect,
            duration: safeDuration,
            resolution: '720p',
          },
        } as Parameters<typeof ai.interactions.create>[0],
        { timeout: 300000 }
      );

      const videoPart =
        'output_video' in interaction ? interaction.output_video : undefined;
      if (!videoPart?.data && !videoPart?.uri) {
        return res.status(502).json({
          error: 'Model video tidak mengembalikan keluaran video. Coba lagi dengan prompt yang lebih jelas.',
        });
      }

      const videoUrl = videoPart.data
        ? `data:${videoPart.mime_type || 'video/mp4'};base64,${videoPart.data}`
        : videoPart.uri;

      res.json({
        videoUrl,
        model: 'gemini-omni-1.2-flash',
        aspectRatio: safeAspect,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // --- Vite / Static Frontend Serving ---
  const server = http.createServer(app);

  // 8. Real-Time Voice Conversation WebSocket Bridge (Live API gemini-3.8-live)
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/ws/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket) => {
    let liveSession: Awaited<ReturnType<ReturnType<typeof getGeminiClient>['live']['connect']>> | null =
      null;

    try {
      const ai = getGeminiClient();
      liveSession = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction:
            'Anda adalah Mentor Suara Riset Sistem Informasi di aplikasi RisetSI. Bantu mahasiswa berdiskusi singkat tentang penelitian AI Agents, Task-Technology Fit, UTAUT, hipotesis, dan eksperimen Python dalam bahasa Indonesia yang ramah dan jelas.',
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'connected' }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: unknown) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              const formatted = formatGeminiError(err);
              clientWs.send(JSON.stringify({ error: formatted.message }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'closed' }));
            }
          },
        },
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: formatted.message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession) return;
      try {
        const parsed = JSON.parse(raw.toString()) as { audio?: string; text?: string };
        if (parsed.audio) {
          liveSession.sendRealtimeInput({
            audio: {
              data: parsed.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (parsed.text) {
          liveSession.sendRealtimeInput({ text: parsed.text });
        }
      } catch (err) {
        console.error('Live WS message parse error:', err);
      }
    });

    clientWs.on('close', () => {
      try {
        liveSession?.close();
      } catch {
        // Ignore cleanup close errors
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`RisetSI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
