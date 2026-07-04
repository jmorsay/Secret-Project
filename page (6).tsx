"use client";

let csrfToken: string | null = null;

async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  const response = await fetch("/api/security/csrf", { cache: "no-store" });
  const payload = await response.json();
  csrfToken = payload.data.csrfToken;
  return csrfToken;
}

export async function apiFetch<T>(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("x-csrf-token", await getCsrfToken());
  if (!(init.body instanceof FormData) && init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(url, { ...init, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error?.message ?? payload.data?.message ?? "Request failed");
  }
  return payload as T;
}
