import { getItem } from "@/lib/storage.js";

/** Every API route is POST, so this client only sends POST requests. */

async function post(path, body = {}) {
  const user_info = getItem("session", {}) || {};

  const requestBody = {
    ...body,
    user_id: user_info.id ?? null,
    branch_id: user_info.branch_id ?? null,
    society_id: user_info.society_id ?? null,
  };

  const response = await fetch(`/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status})`);
  }

  return payload;
}

export const api = { post };
