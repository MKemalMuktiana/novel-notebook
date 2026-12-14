const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || `Permintaan gagal (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  listNovels: () => request('/novels'),
  createNovel: (payload) =>
    request('/novels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNovel: (novelId) => request(`/novels/${encodeURIComponent(novelId)}`),
  deleteNovel: (novelId) =>
    request(`/novels/${encodeURIComponent(novelId)}`, {
      method: 'DELETE',
    }),
  createChapter: (novelId, payload) =>
    request(`/novels/${encodeURIComponent(novelId)}/chapters`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateChapter: (novelId, chapterId, payload) =>
    request(
      `/novels/${encodeURIComponent(novelId)}/chapters/${encodeURIComponent(chapterId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    ),
  deleteChapter: (novelId, chapterId) =>
    request(
      `/novels/${encodeURIComponent(novelId)}/chapters/${encodeURIComponent(chapterId)}`,
      {
        method: 'DELETE',
      },
    ),
  getUTWorkspace: () => request('/ut/workspace'),
  saveUTWorkspace: (payload) =>
    request('/ut/workspace', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
