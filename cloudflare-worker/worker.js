// Cloudflare Worker Proxy cho LuMix Mirror (Google Gemini 2.5 Flash)
// Giấu GEMINI_API_KEY an toàn trong biến môi trường bí mật (Secrets), không lộ trên GitHub Pages.

const MAX_PAYLOAD_BYTES = 21 * 1024 * 1024; // ~15MB audio sau khi mã hóa base64
const ALLOWED_ORIGINS = [
  'https://chuvoiconobandon1.github.io',
  'http://localhost:8765',
  'http://127.0.0.1:8765',
];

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
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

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
          temperature: 0.2,
          responseMimeType: 'application/json',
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
        JSON.stringify({ error: data?.error?.message || `Gemini HTTP ${upstream.status}` }),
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
