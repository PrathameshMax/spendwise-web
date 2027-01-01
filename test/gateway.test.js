import { expect, test } from 'vitest';
import { ApiError, describeProblem, loginUrl, readCsrfToken } from '../src/gateway';

test('login starts at the gateway, which runs the OIDC flow', () => {
  expect(loginUrl()).toBe('http://localhost:8080/oauth2/authorization/keycloak');
});

test('the CSRF token is read from the XSRF-TOKEN cookie', () => {
  document.cookie = 'XSRF-TOKEN=a%2Fb';
  expect(readCsrfToken()).toBe('a/b');
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  expect(readCsrfToken()).toBeNull();
});

test('errors read well from problem details, plain text or nothing', () => {
  expect(describeProblem({ status: 404, body: { title: 'Not Found', detail: 'No budget 7' } })).toEqual({
    title: 'Not Found',
    detail: 'No budget 7',
  });
  expect(describeProblem({ status: 502, body: 'Bad gateway' })).toEqual({ title: 'HTTP 502', detail: 'Bad gateway' });
  expect(describeProblem({ status: 500, body: null })).toEqual({ title: 'HTTP 500', detail: null });
});

test('an ApiError keeps the status and the reference to quote', () => {
  const error = new ApiError({ status: 409, body: { title: 'Conflict' }, correlationId: 'c-1' });
  expect(error.message).toBe('Conflict');
  expect(error.status).toBe(409);
  expect(error.reference).toBe('c-1');
});
