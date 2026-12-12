const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/posts`;

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data?.details?.join(', ');
    throw new Error(detail || data?.error || `Error ${res.status}`);
  }
  return data;
}

export const postsApi = {
  getAll: () => request(BASE_URL),
  create: (post) => request(BASE_URL, { method: 'POST', body: JSON.stringify(post) }),
  remove: (id) => request(`${BASE_URL}/${id}`, { method: 'DELETE' }),
};
