import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { json, openApp, signedIn } from './helpers.jsx';

test('the dashboard shows the profile from users/me', async () => {
  signedIn(() => json({ email: 'alice@spendwise.dev', preferredCurrency: 'INR' }));
  openApp('/dashboard');
  await screen.findByText('alice@spendwise.dev');
  expect(screen.getByText('INR')).toBeTruthy();
});

test('a service error reads clearly, shows its reference, and Retry recovers', async () => {
  let calls = 0;
  signedIn(() => {
    calls += 1;
    return calls === 1
      ? json({ title: 'Service Unavailable', detail: 'user-service is down' }, 503, { 'X-Correlation-ID': 'abc123' })
      : json({ email: 'alice@spendwise.dev', preferredCurrency: 'INR' });
  });
  openApp('/dashboard');
  await screen.findByText('Could not load this');
  expect(screen.getByText(/user-service is down/)).toBeTruthy();
  expect(screen.getByText('abc123')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('alice@spendwise.dev');
});

test('an ended session asks to sign in again', async () => {
  signedIn(() => json(null, 401));
  openApp('/dashboard');
  await screen.findByText('Your session has ended');
  expect(screen.getByRole('button', { name: 'Sign in again' })).toBeTruthy();
});

test('the gateway going away mid-session shows the unreachable message', async () => {
  signedIn(() => {
    throw new TypeError('Failed to fetch');
  });
  openApp('/dashboard');
  await screen.findByText(/Cannot reach the API gateway/);
});

test("the gateway's own 500 shows its requestId as the reference", async () => {
  signedIn(() => json({ status: 500, error: 'Internal Server Error', requestId: 'cabc091e-92' }, 500));
  openApp('/dashboard');
  await screen.findByText('cabc091e-92');
});
