/** Every API route is POST, so this client only sends POST requests. */
const STORAGE_KEY = "coop_member";

async function post(path, body = {}) {
  let user_info = {};
  try {
    user_info = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    user_info = {};
  }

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
