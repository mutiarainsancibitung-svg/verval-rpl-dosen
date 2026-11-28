const MAX_BODY_BYTES = 65536;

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

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function diagnoseNonJsonUpstream(upstreamText, statusCode) {
  const text = String(upstreamText || '');
  if (/Script function not found:\s*doPost/i.test(text)) {
    return 'Fungsi doPost belum ditemukan di Apps Script. Pastikan Code.gs terbaru sudah disimpan dan di-deploy sebagai New version.';
  }
  if (/accounts\.google\.com|ServiceLogin|Sign in/i.test(text)) {
    return 'Web App Apps Script meminta login Google. Ubah akses deployment Apps Script menjadi Execute as: Me dan Who has access: Anyone.';
  }
  if (/Page Not Found|Halaman Tidak Ditemukan|Unable to open the file/i.test(text) || statusCode === 404) {
    return 'URL APPS_SCRIPT_URL tidak ditemukan (404). Periksa kembali URL /exec di Environment Variables Cloudflare.';
  }
  const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
  const titleHint = titleMatch?.[1] ? ` (${titleMatch[1].trim()})` : '';
  return `Respons server Apps Script bukan JSON (HTTP ${statusCode}${titleHint}). Pastikan Code.gs terbaru sudah di-deploy sebagai New version dengan akses Anyone.`;
}

export async function onRequestGet() {
  return jsonResponse({
    ok: true,
    service: 'rpl-penilaian-proxy',
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const appsScriptUrl = String(env.APPS_SCRIPT_URL || '').trim();
  const proxySecret = String(env.PROXY_SECRET || '').trim();

  if (!appsScriptUrl || !proxySecret) {
    return jsonResponse(
      {
        success: false,
        errorCode: 'CONFIG_ERROR',
        message: 'Konfigurasi APPS_SCRIPT_URL atau PROXY_SECRET di Cloudflare belum lengkap.',
      },
      500
    );
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      {
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Content-Type harus application/json.',
      },
      415
    );
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse(
      {
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Gagal membaca body permintaan.',
      },
      400
    );
  }

  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return jsonResponse(
      {
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Ukuran permintaan melebihi batas maksimum.',
      },
      413
    );
  }

  let body;
  try {
    body = JSON.parse(rawBody);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Invalid object');
    }
  } catch {
    return jsonResponse(
      {
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Format JSON tidak valid.',
      },
      400
    );
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '';

  const forwardPayload = {
    ...body,
    _proxySecret: proxySecret,
    _clientIp: clientIp,
  };

  let upstreamRes;
  try {
    upstreamRes = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(forwardPayload),
      redirect: 'follow',
    });
  } catch {
    return jsonResponse(
      {
        success: false,
        errorCode: 'UPSTREAM_ERROR',
        message: 'Tidak dapat terhubung ke server Apps Script.',
      },
      502
    );
  }

  const upstreamText = await upstreamRes.text();
  let data;
  try {
    data = JSON.parse(upstreamText);
  } catch {
    return jsonResponse(
      {
        success: false,
        errorCode: 'UPSTREAM_ERROR',
        message: diagnoseNonJsonUpstream(upstreamText, upstreamRes.status),
      },
      502
    );
  }

  if (data && data.success === false) {
    const mappedStatus = ERROR_STATUS_MAP[data.errorCode] || 500;
    return jsonResponse(data, mappedStatus);
  }

  return jsonResponse(data, 200);
}

export async function onRequest() {
  return jsonResponse(
    {
      success: false,
      errorCode: 'METHOD_NOT_ALLOWED',
      message: 'Metode HTTP tidak diizinkan.',
    },
    405
  );
}
