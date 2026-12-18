const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Request failed');
  return data;
}

export const api = {
  getTests: (params = {}) => {
    const query = new URLSearchParams(params);
    return request(`/tests?${query}`);
  },
  getTest: (id) => request(`/tests/${id}`),
  setQuarantine: (id, quarantined) =>
    request(`/tests/${id}/quarantine`, { method: 'PATCH', body: JSON.stringify({ quarantined }) }),
  createRun: (run) =>
    request('/runs', { method: 'POST', body: JSON.stringify(run) })
};
