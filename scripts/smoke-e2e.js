/* eslint-disable no-console */
const BASE_URL = process.env.SMOKE_BASE_URL || 'http://localhost:3000';

const randomId = Math.random().toString(36).slice(2, 10);
const email = `smoke_${Date.now()}_${randomId}@example.com`;
const password = 'SmokeTest123!';

const request = async (path, options = {}, token) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}/api${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} on ${path}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body;
};

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
};

const run = async () => {
  console.log(`Running smoke E2E against ${BASE_URL}`);

  const register = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
      name: 'Smoke',
      surname: 'Tester',
    }),
  });
  assert(register?.token, 'register token missing');
  assert(register?.user?.id, 'register user id missing');
  console.log('OK auth/register');

  const login = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert(login?.token, 'login token missing');
  const token = login.token;
  console.log('OK auth/login');

  const me = await request('/auth/me', { method: 'GET' }, token);
  assert(me?.email === email, 'auth/me email mismatch');
  console.log('OK auth/me');

  await request('/profile', {
    method: 'PUT',
    body: JSON.stringify({
      location: 'Istanbul, TR',
      bio: 'Smoke test profile',
      gender: 'male',
      age: 25,
    }),
  }, token);
  console.log('OK profile update');

  await request('/profile/preferences', {
    method: 'PUT',
    body: JSON.stringify({
      relationship_type: 'long',
      looking_for_gender: 'any',
      min_age: 21,
      max_age: 35,
    }),
  }, token);
  console.log('OK profile preferences update');

  await request('/profile/movie-preferences', {
    method: 'PUT',
    body: JSON.stringify({
      liked_categories: ['Action', 'Drama'],
      blacklist_categories: ['Gore'],
    }),
  }, token);
  console.log('OK movie preferences update');

  const blocks = await request('/profile/blocks', { method: 'GET' }, token);
  assert(Array.isArray(blocks), 'profile/blocks should return array');
  console.log('OK profile/blocks');

  const reports = await request('/profile/reports', { method: 'GET' }, token);
  assert(Array.isArray(reports), 'profile/reports should return array');
  console.log('OK profile/reports');

  const threads = await request('/messages/threads', { method: 'GET' }, token);
  assert(Array.isArray(threads), 'messages/threads should return array');
  console.log('OK messages/threads');

  const discover = await request('/swipe/discover', { method: 'GET' }, token);
  assert(Array.isArray(discover), 'swipe/discover should return array');
  console.log('OK swipe/discover');

  const matches = await request('/swipe/matches', { method: 'GET' }, token);
  assert(Array.isArray(matches), 'swipe/matches should return array');
  console.log('OK swipe/matches');

  console.log('Smoke E2E completed successfully.');
};

run().catch((error) => {
  console.error('Smoke E2E failed.');
  console.error(error.message);
  if (error.body) {
    console.error('Response body:', error.body);
  }
  process.exit(1);
});
