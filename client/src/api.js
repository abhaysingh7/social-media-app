const apiUrl = (process.env.REACT_APP_API_URL || "http://localhost:6001").replace(/\/+$/, "");

export function assetUrl(name) {
  if (!name) return undefined;
  return `${apiUrl}/assets/${name.split("/").map(encodeURIComponent).join("/")}`;
}

export async function request(path, { token, json, body, ...options } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  let response;
  try {
    response = await fetch(`${apiUrl}${path}`, { ...options, headers, body });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not reach the API. Check that the server is running.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "The request failed. Try again.");
  if (data === null) throw new Error("The server returned an unexpected response.");
  return data;
}
