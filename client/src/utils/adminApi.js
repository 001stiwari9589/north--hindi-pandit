export async function adminFetch(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(`/api/admin${path}`, {
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers
    },
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    ...rest
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function uploadAdminImage(file) {
  const form = new FormData();
  form.append('image', file);
  return adminFetch('/upload', { method: 'POST', body: form });
}
