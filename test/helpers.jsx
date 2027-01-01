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

export const profile = { email: 'alice@spendwise.dev', preferredCurrency: 'INR' };
export const emptyMonth = { totalSpent: 0, totalIncome: 0, expenseCount: 0, categories: [] };

export const emptyPage = { content: [], totalElements: 0 };

// The API as Alice sees it: her profile, and the same insights, budgets and transactions for any month
export function aliceApi(insights = emptyMonth, budgets = [], transactions = emptyPage) {
  return (path) => {
    if (path === '/api/v1/users/me') return json(profile);
    if (path === '/api/v1/budgets/summary') return json(budgets);
    if (path === '/api/v1/transactions') return json(transactions);
    return json(insights);
  };
}
