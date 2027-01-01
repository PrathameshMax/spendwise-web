import { fireEvent, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { fakeGateway, json, openApp, signedIn } from './helpers.jsx';

const profile = { email: 'alice@spendwise.dev', preferredCurrency: 'INR' };

test('a visitor sees the landing page with Sign in and no menu', async () => {
  fakeGateway(() => json(null, 401));
  openApp('/');
  await screen.findByText('Know where your money goes');
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();
  expect(screen.getByText('local dev')).toBeTruthy();
});

test('a visitor who opens a signed-in page is sent to the landing page', async () => {
  fakeGateway(() => json(null, 401));
  openApp('/budgets');
  await screen.findByText('Know where your money goes');
  expect(window.location.pathname).toBe('/');
});

test('a signed-in user at / goes on to the dashboard, with the menu', async () => {
  signedIn(() => json(profile));
  openApp('/');
  await screen.findByText('Signed in as Alice.');
  expect(window.location.pathname).toBe('/dashboard');
  expect(screen.getByRole('link', { name: 'Dashboard' }).className).toContain('active');
});

test('the menu opens Transactions and Budgets', async () => {
  signedIn(() => json(profile));
  openApp('/dashboard');
  fireEvent.click(await screen.findByRole('link', { name: 'Transactions' }));
  expect(window.location.pathname).toBe('/transactions');
  fireEvent.click(screen.getByRole('link', { name: 'Budgets' }));
  expect(window.location.pathname).toBe('/budgets');
});

test('Sign out posts the CSRF token to the gateway', async () => {
  const submit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
  document.cookie = 'XSRF-TOKEN=token-123';
  signedIn(() => json(profile));
  openApp('/dashboard');
  fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }));
  const form = submit.mock.contexts[0];
  expect(form.action).toBe('http://localhost:8080/logout');
  expect(form.querySelector('input[name="_csrf"]').value).toBe('token-123');
});

test('an unknown address shows Page not found', async () => {
  fakeGateway(() => json(null, 401));
  openApp('/nope');
  await screen.findByText('Page not found');
});

test('a failed login shows the login error page', async () => {
  fakeGateway(() => json(null, 401));
  openApp('/?login_error');
  await screen.findByText(/sign-in/i);
});

test('with the gateway down, the app says so and Retry checks again', async () => {
  fakeGateway(() => {
    throw new TypeError('Failed to fetch');
  });
  openApp('/dashboard');
  await screen.findByText('Cannot reach the API gateway');
  fakeGateway(() => json(null, 401));
  fireEvent.click(screen.getByRole('button', { name: /retry/i }));
  await screen.findByText('Know where your money goes');
});

test('a gateway error on the session check shows the error page', async () => {
  fakeGateway(() => json({ title: 'Bad Gateway' }, 502));
  openApp('/');
  await screen.findByText('The gateway answered 502');
});
