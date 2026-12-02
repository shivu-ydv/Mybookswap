let accessToken = null;
let onAuthExpired = () => {};
let refreshPromise;
export const setToken = (value) => { accessToken = value; };
export const setAuthExpired = (handler) => { onAuthExpired = handler; };

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    method: options.method || 'GET',
    credentials: 'include',
    headers: { ...(options.body !== undefined && { 'Content-Type': 'application/json' }), ...(accessToken && { Authorization: `Bearer ${accessToken}` }) },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = request('/auth/refresh', { method: 'POST' }).then(({ response, data }) => {
      if (!response.ok) throw new Error(data.message || 'Session expired');
      setToken(data.accessToken);
      return data;
    }).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function api(path, options = {}) {
  let { response, data } = await request(path, options);
  if (response.status === 401 && accessToken && !path.startsWith('/auth/')) {
    try { await refreshSession(); ({ response, data } = await request(path, options)); }
    catch { setToken(null); onAuthExpired(); }
  }
  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }
  return data;
}
export const qs = (values) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => { if (value !== '' && value !== null && value !== undefined) params.set(key, value); });
  const result = params.toString();
  return result ? `?${result}` : '';
};
