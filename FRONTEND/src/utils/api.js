const BASE = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '');
export async function request(path, { method='GET', body, token, signal } = {}) {
  let response;
  try {
    response = await fetch(BASE + path, {
      method, signal,
      ...(method.toUpperCase() === 'GET' ? { cache: 'no-store' } : {}),
      headers: { ...(body !== undefined ? {'Content-Type':'application/json'} : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Unable to reach the server. Check the connection and try again.');
  }
  if (response.status === 204) return null;
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed (HTTP ' + response.status + ').');
    error.status = response.status;
    if (response.status === 401 && token) window.dispatchEvent(new Event('medisafe:expired'));
    throw error;
  }
  if (data === null) {
    throw new Error('The API returned an invalid response. Check the API URL and server connection.');
  }
  return data;
}
