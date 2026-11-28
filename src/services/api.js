const API_BASE = import.meta.env.VITE_API_BASE || '/api';

let sessionExpiredHandler = null;

export class ApiError extends Error {
  constructor(message, errorCode = 'UNKNOWN_ERROR', status = 500) {
    super(message);
    this.name = 'ApiError';
    this.errorCode = errorCode;
    this.status = status;
  }
}

export function registerSessionExpiredHandler(handler) {
  sessionExpiredHandler = typeof handler === 'function' ? handler : null;
}

function isSessionExpiredResponse(data, action) {
  if (action === 'loginUser' || action === 'logoutUser') return false;
  if (data?.errorCode === 'SESSION_EXPIRED') return true;
  const msg = String(data?.message || '').toLowerCase();
  return msg.includes('sesi login');
}

export async function call(action, payload = {}, token = null) {
  const body = {
    action,
    ...payload,
  };
  if (token) {
    body.token = token;
  }

  let response;
  try {
    response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      'NETWORK_ERROR',
      0
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      'Respons server tidak valid.',
      'INVALID_RESPONSE',
      response.status
    );
  }

  if (!response.ok || data?.success === false) {
    const errorCode = data?.errorCode || 'REQUEST_FAILED';
    const message = data?.message || 'Permintaan gagal diproses.';

    if (isSessionExpiredResponse(data, action) && sessionExpiredHandler) {
      sessionExpiredHandler();
    }

    throw new ApiError(message, errorCode, response.status);
  }

  return data;
}
