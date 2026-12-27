// Cloudflare Worker Proxy cho LuMix Mirror (Google Gemini 3.5 Flash-Lite)
// Giấu GEMINI_API_KEY an toàn trong biến môi trường bí mật (Secrets), không lộ trên GitHub Pages.

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_PAYLOAD_BYTES = 21 * 1024 * 1024; // ~15MB audio sau khi mã hóa base64
const ALLOWED_ORIGINS = [
  'https://chuvoiconobandon1.github.io',
  'http://localhost:8765',
  'http://127.0.0.1:8765',
];

function vietnameseErrorMessage(status, detail) {
  const extra = detail ? ` (${String(detail).slice(0, 180)})` : '';
  switch (status) {
    case 400: return `Yêu cầu gửi tới Gemini không hợp lệ (HTTP 400).${extra}`;
    case 401: return `API Key không hợp lệ hoặc chưa xác thực (HTTP 401).${extra}`;
    case 403: return `API Key không có quyền truy cập ${GEMINI_MODEL} (HTTP 403).${extra}`;
    case 404: return `Không tìm thấy model ${GEMINI_MODEL} (HTTP 404).${extra}`;
    case 429: return `Đã vượt giới hạn lượt gọi Gemini API (HTTP 429). Vui lòng đợi rồi thử lại.${extra}`;
    case 500:
    case 503: return `Máy chủ Gemini đang gặp sự cố tạm thời (HTTP ${status}).${extra}`;
    default: return `Lỗi kết nối Gemini API (HTTP ${status}).${extra}`;
  }
}

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (request.method === 'GET' && (new URL(request.url).pathname === '/health' || new URL(request.url).pathname === '/api/health')) {
      return new Response(
        JSON.stringify({ ok: true, model: GEMINI_MODEL, keyConfigured: Boolean(env.GEMINI_API_KEY) }),
        { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Only POST is supported' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (contentLength > MAX_PAYLOAD_BYTES) {
      return new Response(JSON.stringify({ error: 'Audio payload too large (max ~15MB)' }), {
        status: 413,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'GEMINI_API_KEY is not configured on Worker' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(request.url);
    const body = await request.json().catch(() => null);
    if (!body || !body.prompt) {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    const endpoint =
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    let geminiPayload;
    if (url.pathname.endsWith('/grade')) {
      if (!body.audioBase64) {
        return new Response(JSON.stringify({ error: 'Missing audioBase64' }), {
          status: 400,
          headers: { ...headers, 'Content-Type': 'application/json' },
        });
      }
      geminiPayload = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: body.prompt },
              {
                inlineData: {
                  mimeType: body.mimeType || 'audio/webm',
                  data: body.audioBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          ...(body.schema ? { responseSchema: body.schema } : {}),
        },
      };
    } else {
      // /socratic
      geminiPayload = {
        contents: [{ role: 'user', parts: [{ text: body.prompt }] }],
        generationConfig: { temperature: 0.5 },
      };
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(geminiPayload),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return new Response(
        JSON.stringify({ error: vietnameseErrorMessage(upstream.status, data?.error?.message) }),
        {
          status: upstream.status,
          headers: { ...headers, 'Content-Type': 'application/json' },
        }
      );
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return new Response(JSON.stringify({ text, reply: text }), {
      status: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
    });
  },
};
