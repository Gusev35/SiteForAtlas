const API_URL = 'https://script.google.com/macros/s/AKfycbwik8Gx-dIGfVHMmjMxcCARzsv2xp1DcBjFDBj7AfwaBJby7idi4EJ3dgljVZcHkmEMeg/exec';

async function callApi(payload) {
  // Apps Script Web App не отдаёт CORS-заголовки при прямом fetch,
  // поэтому шлём как text/plain — это обходит preflight.
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

// ---- Сессия в localStorage ----
function saveSession(token, displayName, role) {
  localStorage.setItem('sfa_token', token);
  localStorage.setItem('sfa_name', displayName);
  localStorage.setItem('sfa_role', role);
}
function getToken() { return localStorage.getItem('sfa_token'); }
function getName()  { return localStorage.getItem('sfa_name'); }
function getRole()  { return localStorage.getItem('sfa_role'); }
function clearSession() {
  ['sfa_token','sfa_name','sfa_role'].forEach(k => localStorage.removeItem(k));
}

// ---- Публичное API ----
async function apiRegister(login, password, displayName) {
  return callApi({ action: 'register', login, password, displayName });
}
async function apiLogin(login, password) {
  const r = await callApi({ action: 'login', login, password });
  if (r.ok) saveSession(r.token, r.displayName, r.role);
  return r;
}
async function apiLogout() {
  const t = getToken();
  if (t) await callApi({ action: 'logout', token: t });
  clearSession();
}
async function apiCreatePost(title, content, tags) {
  return callApi({ action: 'createPost', token: getToken(), title, content, tags });
}
async function apiListPosts() {
  return callApi({ action: 'listPosts' });
}
