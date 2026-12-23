/**
 * Centralised API layer. UI components never call fetch directly.
 * Endpoints below are the ones that exist in the ASP.NET Core API
 * (Tilescalculator_API) - see README for the list.
 */
import { pascalKeys } from '../utils/format';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5256/api').replace(/\/+$/, '');
const TOKEN_KEY = 'tc.auth.token';
const USER_KEY = 'tc.auth.user';

/* ---------------------------- token storage ---------------------------- */
// sessionStorage: token is cleared when the tab/browser closes.
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t) => sessionStorage.setItem(TOKEN_KEY, t),
  getUser: () => {
    try { return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  },
  setUser: (u) => sessionStorage.setItem(USER_KEY, JSON.stringify(u)),
  clear: () => { sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(USER_KEY); },
};

let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => { unauthorizedHandler = fn; };

export class ApiError extends Error {
  constructor(message, status) { super(message); this.name = 'ApiError'; this.status = status; }
}

function extractMessage(status, text) {
  if (!text) return `Request failed (${status}).`;
  try {
    const j = JSON.parse(text);
    if (typeof j === 'string') return j;
    if (j.message) return j.error ? `${j.message} ${j.error}` : j.message;
    if (j.errors) return Object.values(j.errors).flat().join(' ');
    if (j.title) return j.title;
  } catch { /* plain text */ }
  return text;
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method, headers, body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the API is running and VITE_API_BASE_URL is correct.', 0);
  }

  const text = await res.text();
  if (!res.ok) {
    if (res.status === 401 && auth && unauthorizedHandler) unauthorizedHandler();
    let msg = extractMessage(res.status, text);
    if (res.status === 403) msg = 'You do not have permission to perform this action.';
    throw new ApiError(msg, res.status);
  }
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

/* -------------------------------- Auth --------------------------------- */
export const authApi = {
  login: (email, password) => request('/Auth/login', { method: 'POST', body: { Email: email, Password: password }, auth: false }),
  me: () => request('/Auth/me'),
};

/* ----------------------------- Customers ------------------------------- */
export const customersApi = {
  list: async () => pascalKeys(await request('/Customers')),
  get: async (id) => pascalKeys(await request(`/Customers/${id}`)),
  create: (dto) => request('/Customers', { method: 'POST', body: dto }),
  update: (id, dto) => request(`/Customers/${id}`, { method: 'PUT', body: dto }),
  remove: (id) => request(`/Customers/${id}`, { method: 'DELETE' }),
};

/* -------------------------------- Users -------------------------------- */
export const usersApi = {
  list: async () => pascalKeys(await request('/Users')),
  get: async (id) => pascalKeys(await request(`/Users/${id}`)),
  create: (dto) => request('/Users', { method: 'POST', body: dto }),
  update: (id, dto) => request(`/Users/${id}`, { method: 'PUT', body: dto }),
  remove: (id) => request(`/Users/${id}`, { method: 'DELETE' }),
};

/* ---------------------------- Sales persons ---------------------------- */
export const salesPersonApi = {
  list: async () => pascalKeys(await request('/SalesPerson')),
  get: async (id) => pascalKeys(await request(`/SalesPerson/${id}`)),
  // id + name only, for the "Sales Person" dropdown on the customer form
  lookup: async () => pascalKeys(await request('/SalesPerson/lookup')),
  create: (dto) => request('/SalesPerson', { method: 'POST', body: dto }),
  update: (id, dto) => request(`/SalesPerson/${id}`, { method: 'PUT', body: dto }),
  remove: (id) => request(`/SalesPerson/${id}`, { method: 'DELETE' }),
};

/* --------------------------- Tile calculation -------------------------- */
export const tileApi = {
  tileSizes: (areaCode) => request(`/TileCalculation/tile-sizes/${encodeURIComponent(areaCode)}`),
  stepRiserSizes: () => request('/TileCalculation/step-riser-sizes'),
  searchCustomers: (term) => request(`/TileCalculation/search-customers?term=${encodeURIComponent(term)}`),
  reports: async () => pascalKeys(await request('/TileCalculation/reports')),
  get: async (docNum) => {
    const r = await request(`/TileCalculation/${encodeURIComponent(docNum)}`);
    return { header: pascalKeys(r.header), lines: pascalKeys(r.lines || []) };
  },
  save: (payload) => request('/TileCalculation', { method: 'POST', body: payload }),
  update: (docNum, payload) => request(`/TileCalculation/${encodeURIComponent(docNum)}`, { method: 'PUT', body: payload }),
  remove: (docNum) => request(`/TileCalculation/${encodeURIComponent(docNum)}`, { method: 'DELETE' }),
};

export const universalRoomApi = {
  list: () => request('/universal-room-estimates'),
  get: id => request(`/universal-room-estimates/${id}`),
  save: body => request('/universal-room-estimates', {method:'POST',body}),
  update: (id,body) => request(`/universal-room-estimates/${id}`, {method:'PUT',body}),
};
