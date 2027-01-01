import { GATEWAY_URL, LOGIN_PATH } from './config';

/**
 * The SPA never sees an access token. Every call carries only the gateway's
 * HttpOnly SPENDWISE_SESSION cookie (credentials: 'include'); the gateway looks
 * up the tokens in its Redis session and relays them to the services.
 */
export class GatewayUnreachableError extends Error {
  constructor(url, cause) {
    super(`Cannot reach the API gateway at ${url}`);
    this.name = 'GatewayUnreachableError';
    this.url = url;
    this.cause = cause;
  }
}

async function request(path, init = {}) {
  let response;
  try {
    response = await fetch(`${GATEWAY_URL}${path}`, {
      ...init,
      credentials: 'include',
      redirect: 'manual',
      headers: { Accept: 'application/json', ...(init.headers ?? {}) },
    });
  } catch (cause) {
    throw new GatewayUnreachableError(GATEWAY_URL, cause);
  }

  // A redirect (e.g. towards Keycloak) means the session cannot be used as-is.
  if (response.type === 'opaqueredirect') {
    return { path, status: 401, ok: false, body: null, correlationId: null, redirected: true };
  }

  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return {
    path,
    status: response.status,
    ok: response.ok,
    body,
    correlationId: response.headers.get('X-Correlation-ID'),
    redirected: false,
  };
}

export const fetchSessionUser = () => request('/bff/user');

export const loginUrl = () => `${GATEWAY_URL}${LOGIN_PATH}`;

export function startLogin() {
  window.location.assign(loginUrl());
}

// The gateway writes XSRF-TOKEN (readable, not HttpOnly) on every response.
// Cookies are not port-scoped, so a page on localhost:5173 can read the cookie
// set by localhost:8080.
export function readCsrfToken() {
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='));
  return entry ? decodeURIComponent(entry.substring('XSRF-TOKEN='.length)) : null;
}

// Top-level form POST (not fetch): the gateway answers with a redirect to
// Keycloak's end-session endpoint, which then returns the browser here.
export function submitLogout(csrfToken) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `${GATEWAY_URL}/logout`;
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = '_csrf';
  input.value = csrfToken;
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

// RFC 7807 problem details from the gateway/services, or a fallback text.
export function describeProblem(result) {
  const body = result.body;
  if (body && typeof body === 'object') {
    return {
      title: body.title ?? body.error ?? `HTTP ${result.status}`,
      detail: body.detail ?? body.message ?? null,
    };
  }
  return { title: `HTTP ${result.status}`, detail: typeof body === 'string' ? body.slice(0, 300) : null };
}

// Any answer that isn't 2xx, with what a page needs to explain it.
export class ApiError extends Error {
  constructor(result) {
    const { title, detail } = describeProblem(result);
    super(detail ? `${title}: ${detail}` : title);
    this.name = 'ApiError';
    this.status = result.status;
    this.reference = result.correlationId ?? result.body?.requestId;
  }
}

// GET a JSON resource through the gateway: its body on 2xx, an ApiError otherwise.
export async function get(path) {
  const result = await request(path);
  if (!result.ok) {
    throw new ApiError(result);
  }
  return result.body;
}

// POST a JSON body through the gateway: the saved resource on 2xx, an ApiError otherwise.
// The gateway accepts a change only when the X-XSRF-TOKEN header matches its XSRF-TOKEN
// cookie. Another site can make the browser send the cookie, but it can't read it to copy it.
export async function post(path, body) {
  const result = await request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': readCsrfToken() ?? '' },
    body: JSON.stringify(body),
  });
  if (!result.ok) {
    throw new ApiError(result);
  }
  return result.body;
}

// What to tell the user when a change is refused: the service's own words,
// except where a plain next step helps more
export function describeRefusal(error) {
  if (error.status === 401) return 'Your session has ended. Sign in again, then add it.';
  if (error.status === 403) return 'The change was refused (403). Reload the page and try again.';
  return error.message;
}
