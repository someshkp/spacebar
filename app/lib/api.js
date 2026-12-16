const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const KEY = 'spacebar.session';
const SESSION_CHANGED = 'spacebar:session-changed';
const announce = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_CHANGED)); };

export function saveSession(data) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...data, expiresAt: Date.now() + (data.expiresIn || 3600) * 1000 }));
  announce();
}
export function clearSession() {
  sessionStorage.removeItem(KEY);
  announce();
}
export function subscribeToSession(listener) {
  window.addEventListener(SESSION_CHANGED, listener);
  return () => window.removeEventListener(SESSION_CHANGED, listener);
}
// Cached by its stored text, so the same object is returned until the session really changes.
let cachedText;
let cachedSession = null;
function session() {
  const text = sessionStorage.getItem(KEY) || 'null';
  if (text !== cachedText) {
    cachedText = text;
    try { cachedSession = JSON.parse(text); } catch { cachedSession = null; }
  }
  return cachedSession;
}
export const sessionUser = () => session()?.user || null;
export function sessionDashboardPath() {
  const current = session();
  return current?.token ? dashboardPath(current.user?.role) || '/account' : '';
}
export function dashboardPath(role) {
  if (role === 'creator') return '/dashboard/creator';
  if (role === 'business') return '/dashboard/brand';
  if (role === 'admin') return '/admin';
  return null;
}
export async function currentUser() {
  const token = await accessToken();
  if (!token) return null;
  if (session()?.user) return session().user;
  const { user } = await api('/me');
  updateSessionUser(user);
  return user;
}
function updateSessionUser(user) {
  const current = session();
  if (!current || JSON.stringify(current.user) === JSON.stringify(user)) return;
  sessionStorage.setItem(KEY, JSON.stringify({ ...current, user }));
  announce();
}
let refreshing;
export async function accessToken() {
  let current = session();
  if (current?.token && current.expiresAt < Date.now() + 30000) {
    if (!refreshing) refreshing = api('/auth/refresh', { method: 'POST', body: { refreshToken: current.refreshToken }, anonymous: true })
      .then(data => { saveSession(data); return data; })
      .catch(error => { if (error.status) clearSession(); throw error; }) // Keep the session through a network drop.
      .finally(() => { refreshing = null; });
    current = await refreshing;
  }
  return current?.token;
}
export async function api(path, { method = 'GET', body, anonymous = false } = {}) {
  const token = anonymous ? null : await accessToken();
  const isFile = typeof Blob !== 'undefined' && body instanceof Blob;
  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': isFile ? body.type || 'application/octet-stream' : 'application/json' } : {}) },
    body: body ? (isFile ? body : JSON.stringify(body)) : undefined,
    cache: 'no-store',
  }).catch(() => { throw new Error('We could not reach Spacebar. Check your connection and try again.'); });
  if (response.status === 204) return {};
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) clearSession();
    throw Object.assign(new Error((data.message || 'Request failed. Please try again.') + (data.requestId ? ` (Reference: ${data.requestId})` : '')), { status: response.status });
  }
  if (path === '/me' && data.user) updateSessionUser(data.user);
  return data;
}
export async function uploadFile(file, { purpose, collaborationId, name } = {}) {
  const query = new URLSearchParams({ purpose, name: name || file.name || 'Untitled', ...(collaborationId ? { collaborationId } : {}) });
  return (await api(`/files?${query}`, { method: 'POST', body: file })).file;
}
// Opens the live event stream and calls onEvent for each event. Resolves when the stream ends.
export async function readStream(onEvent, signal) {
  const token = await accessToken();
  if (!token) return;
  const response = await fetch(`${API_URL}/api/stream`, { headers: { Authorization: `Bearer ${token}` }, signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Live updates unavailable.');
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const parts = buffer.split('\n\n');
    buffer = parts.pop();
    for (const part of parts) if (part.startsWith('data: ')) onEvent(JSON.parse(part.slice(6)));
  }
}
