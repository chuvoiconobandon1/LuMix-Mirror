# Cloudflare Worker Proxy cho LuMix Mirror (Google Gemini 3.5 Flash-Lite)

Giúp website trên **GitHub Pages** gọi Google Gemini 3.5 Flash-Lite an toàn **mà không lộ API Key** trong mã nguồn công khai.

## Cách triển khai nhanh (3 bước)

1. Cài đặt và đăng nhập Cloudflare Wrangler:
   ```bash
   cd cloudflare-worker
   npx wrangler login
   ```
2. Lưu `GEMINI_API_KEY` dạng bí mật (Secret):
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   ```
3. Triển khai Worker:
   ```bash
   npx wrangler deploy
   ```
4. Sao chép URL `https://lumix-gemini-proxy.<ten-ban>.workers.dev` dán vào ô **URL Backend / Cloudflare Worker Proxy** trong mục **Cài đặt** của LuMix Mirror.
