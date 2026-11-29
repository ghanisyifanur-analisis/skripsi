import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Periksa panel Settings > Secrets.'
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; code?: number; message?: string };
  const rawMessage = err?.message ?? 'Terjadi kesalahan saat menghubungi layanan Gemini API.';
  const statusCode = typeof err?.status === 'number' ? err.status : typeof err?.code === 'number' ? err.code : 500;

  if (
    statusCode === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message:
        'Akses ditolak oleh Gemini API (403/API Key tidak valid). Periksa kunci API Anda di Settings > Secrets atau pilih model standar (gemini-4-hydrogen / gemini-3.1-flash-lite).',
    };
  }

  if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Kuota API terlampaui atau model yang dipilih memerlukan kunci API berbayar (429 RESOURCE_EXHAUSTED). Anda dapat beralih ke gemini-4-hydrogen / gemini-3.1-flash-lite atau mengaktifkan kunci API berbayar di Settings > Secrets.',
    };
  }

  if (statusCode === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: `Model tidak ditemukan atau tidak tersedia pada proyek API ini: ${rawMessage}`,
    };
  }

  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMessage,
  };
}
