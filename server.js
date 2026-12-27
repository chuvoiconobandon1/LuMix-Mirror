/* =====================================================================
   LuMix Mirror — Backend Node.js trung gian gọi Google Gemini API
   - Đọc GEMINI_API_KEY CHỈ từ biến môi trường của phiên chạy hiện tại.
   - Không lưu khóa ra file, không log khóa, không gửi khóa xuống trình duyệt.
   - Khi dừng server (Ctrl + C), tiến trình kết thúc và không giữ khóa nữa.
   - Không cần cài thêm thư viện npm (chỉ dùng Node.js 18+ có sẵn).
   ===================================================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname);
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const MAX_BODY_BYTES = 21 * 1024 * 1024; // ~15 MB audio sau khi mã hóa base64

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
};

function getCorsHeaders(origin) {
  const allowed =
    !origin ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:') ||
    origin === 'https://chuvoiconobandon1.github.io';
  return {
    'Access-Control-Allow-Origin': allowed ? origin || '*' : 'http://localhost:8765',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

function vietnameseErrorMessage(status, detail) {
  const extra = detail ? ` (${String(detail).slice(0, 180)})` : '';
  switch (status) {
    case 400:
      return `Yêu cầu gửi tới Gemini không hợp lệ hoặc định dạng âm thanh/tham số chưa đúng (HTTP 400).${extra}`;
    case 401:
      return `API Key chưa được xác thực hoặc không hợp lệ (HTTP 401). Hãy kiểm tra lại biến môi trường GEMINI_API_KEY.${extra}`;
    case 403:
      return `API Key không có quyền truy cập model ${GEMINI_MODEL} hoặc bị giới hạn (HTTP 403).${extra}`;
    case 404:
      return `Không tìm thấy model ${GEMINI_MODEL} trên Gemini API (HTTP 404). Hãy kiểm tra tên model hoặc phiên bản API.${extra}`;
    case 429:
      return `Đã vượt giới hạn lượt gọi hoặc hạn mức tạm thời của Gemini API (HTTP 429). Vui lòng đợi vài giây rồi thử nộp lại.${extra}`;
    case 500:
    case 503:
      return `Máy chủ Google Gemini đang gặp sự cố tạm thời (HTTP ${status}). Vui lòng thử nộp lại sau ít phút.${extra}`;
    default:
      return `Lỗi kết nối tới Gemini API (HTTP ${status}).${extra}`;
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('Dung lượng dữ liệu gửi lên vượt giới hạn (~15 MB bản ghi âm).');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        const err = new Error('Dữ liệu JSON gửi lên không hợp lệ.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (err) => reject(err));
  });
}

async function handleGeminiProxy(req, res, route, corsHeaders) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return sendJson(
      res,
      503,
      {
        error:
          'Backend chưa có biến môi trường GEMINI_API_KEY. Hãy dừng server và chạy lại bằng PowerShell: $env:GEMINI_API_KEY="KHÓA_CỦA_BẠN"; node server.js',
        code: 'MISSING_API_KEY',
      },
      corsHeaders
    );
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message }, corsHeaders);
  }

  if (!body || typeof body.prompt !== 'string' || !body.prompt.trim()) {
    return sendJson(
      res,
      400,
      { error: 'Thiếu nội dung prompt gửi tới Gemini API (HTTP 400).' },
      corsHeaders
    );
  }

  const parts = [{ text: body.prompt }];
  if (route === 'grade') {
    if (!body.audioBase64) {
      return sendJson(
        res,
        400,
        { error: 'Thiếu dữ liệu bản ghi âm (audioBase64) để chấm điểm (HTTP 400).' },
        corsHeaders
      );
    }
    parts.push({
      inlineData: {
        mimeType: body.mimeType || 'audio/webm',
        data: body.audioBase64,
      },
    });
  }

  const generationConfig = {
    responseMimeType: 'application/json',
  };
  if (body.schema && typeof body.schema === 'object') {
    generationConfig.responseSchema = body.schema;
  }

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig,
  };

  let upstream;
  try {
    upstream = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (_) {
    return sendJson(
      res,
      500,
      { error: 'Không thể kết nối mạng tới máy chủ Google Gemini. Vui lòng kiểm tra Internet và thử lại.' },
      corsHeaders
    );
  }

  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    const detail = data?.error?.message || '';
    return sendJson(
      res,
      upstream.status,
      { error: vietnameseErrorMessage(upstream.status, detail), status: upstream.status },
      corsHeaders
    );
  }

  const text = (data?.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || '')
    .join('');

  return sendJson(
    res,
    200,
    {
      model: GEMINI_MODEL,
      text,
      reply: text,
    },
    corsHeaders
  );
}

function serveStaticFile(req, res, pathname) {
  const relPath = pathname === '/' || pathname === '' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT_DIR, relPath);

  // Chặn path traversal ra ngoài thư mục dự án
  if (!fullPath.startsWith(ROOT_DIR) || relPath.startsWith('.') || relPath === 'server.js') {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const corsHeaders = getCorsHeaders(origin);
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  // Health check: tuyệt đối KHÔNG trả API Key
  if (req.method === 'GET' && (pathname === '/api/health' || pathname === '/health')) {
    return sendJson(
      res,
      200,
      {
        ok: true,
        model: GEMINI_MODEL,
        keyConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      },
      corsHeaders
    );
  }

  // API endpoints trung gian tới Gemini
  if (req.method === 'POST' && (pathname === '/api/grade' || pathname === '/grade')) {
    await handleGeminiProxy(req, res, 'grade', corsHeaders);
    return;
  }
  if (req.method === 'POST' && (pathname === '/api/socratic' || pathname === '/socratic')) {
    await handleGeminiProxy(req, res, 'socratic', corsHeaders);
    return;
  }

  // Phục vụ giao diện frontend tĩnh trên cùng cổng localhost
  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStaticFile(req, res, pathname);
    return;
  }

  sendJson(res, 405, { error: 'Phương thức HTTP không được hỗ trợ.' }, corsHeaders);
});

server.listen(PORT, HOST, () => {
  const configured = Boolean((process.env.GEMINI_API_KEY || '').trim());
  console.log('');
  console.log('======================================================');
  console.log(`  LuMix Mirror đang chạy tại: http://localhost:${PORT}`);
  console.log(`  Model Gemini: ${GEMINI_MODEL}`);
  console.log(
    `  Trạng thái GEMINI_API_KEY: ${configured ? 'ĐÃ CẤU HÌNH (chỉ giữ trong RAM phiên này)' : 'CHƯA CẤU HÌNH'}`
  );
  if (!configured) {
    console.log('');
    console.log('  Để bật chấm điểm AI tạm thời trên PowerShell:');
    console.log('    $env:GEMINI_API_KEY="KHOA_API_CUA_BAN"');
    console.log('    node server.js');
  }
  console.log('  Nhấn Ctrl + C để dừng server và kết thúc phiên.');
  console.log('======================================================');
  console.log('');
});
