export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

let refreshing = null;
const refresh = () => {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

/** Same-origin JSON client. Renews the access cookie once before giving up. */
export async function api(url, { method = "GET", body, retry = true } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${url}`, {
    method,
    headers: body && !isForm ? { "content-type": "application/json" } : undefined,
    body: body && !isForm ? JSON.stringify(body) : body,
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && retry && url !== "/auth/login") {
    if (await refresh()) return api(url, { method, body, retry: false });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load drops cached admin data
    window.location.assign("/dashboard/login");
  }
  throw new ApiError(data.error || `HTTP ${res.status}`, res.status);
}
