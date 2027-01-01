import { render } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App.jsx';

export const alice = { name: 'Alice', roles: ['CUSTOMER'] };

// A response the way the gateway sends one; null means an empty body
export function json(body, status = 200, headers = {}) {
  return new Response(body === null ? '' : JSON.stringify(body), { status, headers });
}

// Stands in for the gateway: answer(path) returns the Response for each call
export function fakeGateway(answer) {
  globalThis.fetch = vi.fn(async (url) => answer(new URL(url).pathname));
}

// Alice is signed in; every API call gets apiAnswer(path)
export function signedIn(apiAnswer) {
  fakeGateway((path) => (path === '/bff/user' ? json(alice) : apiAnswer(path)));
}

// The whole app, opened at one address
export function openApp(path) {
  window.history.pushState({}, '', path);
  render(<App />);
}
