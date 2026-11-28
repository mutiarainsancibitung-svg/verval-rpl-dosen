import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const ERROR_STATUS_MAP = {
  VALIDATION_ERROR: 400,
  INVALID_CREDENTIALS: 401,
  SESSION_EXPIRED: 401,
  FORBIDDEN: 403,
  INVALID_PROXY_SECRET: 403,
  NOT_FOUND: 404,
  ROW_MISMATCH: 409,
  RATE_LIMITED: 429,
  LOCK_TIMEOUT: 503,
};

function localApiProxyPlugin(env) {
  return {
    name: 'local-rpl-api-proxy',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        if (req.url && req.url !== '/' && req.url !== '') {
          return next();
        }

        if (req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, service: 'rpl-penilaian-vite-dev-proxy' }));
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, errorCode: 'METHOD_NOT_ALLOWED', message: 'Method tidak diizinkan.' }));
          return;
        }

        const appsScriptUrl = env.VITE_DEV_APPS_SCRIPT_URL;
        const proxySecret = env.VITE_DEV_PROXY_SECRET || '';
        if (!appsScriptUrl) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              success: false,
              errorCode: 'CONFIG_ERROR',
              message: 'Setel VITE_DEV_APPS_SCRIPT_URL dan VITE_DEV_PROXY_SECRET di .env.local atau gunakan wrangler pages dev.',
            })
          );
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) {
            chunks.push(chunk);
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const parsed = JSON.parse(rawBody || '{}');
          const forwardPayload = {
            ...parsed,
            _proxySecret: proxySecret,
            _clientIp: req.socket?.remoteAddress || '127.0.0.1',
          };

          const upstream = await fetch(appsScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(forwardPayload),
            redirect: 'follow',
          });

          const text = await upstream.text();
          let data;
          try {
            data = JSON.parse(text);
          } catch {
            let msg = `Respons server Apps Script bukan JSON (HTTP ${upstream.status}).`;
            if (/Script function not found:\s*doPost/i.test(text)) {
              msg = 'Fungsi doPost belum ditemukan di Apps Script. Pastikan Code.gs terbaru sudah di-deploy sebagai New version.';
            } else if (/accounts\.google\.com|ServiceLogin|Sign in/i.test(text)) {
              msg = 'Web App Apps Script meminta login Google. Ubah akses deployment menjadi Execute as: Me dan Who has access: Anyone.';
            }
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, errorCode: 'UPSTREAM_ERROR', message: msg }));
            return;
          }

          res.statusCode = data.success === false ? ERROR_STATUS_MAP[data.errorCode] || 500 : 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        } catch {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, errorCode: 'UPSTREAM_ERROR', message: 'Gagal menghubungi backend.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), localApiProxyPlugin(env)],
  };
});
