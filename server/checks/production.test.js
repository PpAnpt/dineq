import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp({ pool: {}, config: {
  nodeEnv: 'production', appOrigin: 'http://localhost:8080', sessionTtlSeconds: 3600,
} });
test('production image serves the built SPA and deep links', async () => {
  for (const path of ['/', '/login', '/queues', '/my-queue', '/host/queues/example']) {
    const r = await request(app).get(path);
    assert.equal(r.status, 200);
    assert.match(r.headers['content-type'], /text\/html/);
    assert.match(r.text, /id="root"/);
  }
  const html = await request(app).get('/');
  const asset = html.text.match(/src="([^"]+\.js)"/)[1];
  const r = await request(app).get(asset);
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /javascript/);
});
test('SPA fallback cannot hide unknown API routes or missing assets', async () => {
  const api = await request(app).get('/api/missing');
  assert.equal(api.status, 401);
  assert.match(api.headers['content-type'], /json/);
  const asset = await request(app).get('/assets/missing.js');
  assert.equal(asset.status, 404);
});
// Final Delivery regression: the Host history (F-07b) and summary (F-08) pages are opened with
// normal browser navigation, so the production server must return the SPA for those deep links.
test('production image serves the SPA for Host history and summary deep links', async () => {
  for (const path of ['/host/queues/example/history', '/host/queues/example/summary']) {
    const r = await request(app).get(path);
    assert.equal(r.status, 200, path);
    assert.match(r.headers['content-type'], /text\/html/);
    assert.match(r.text, /id="root"/);
  }
});
test('SPA fallback stays limited to known screens', async () => {
  for (const path of ['/host/queues/example/unknown', '/host/queues/example/history/extra', '/host/queues']) {
    const r = await request(app).get(path);
    assert.equal(r.status, 404, path);
    assert.match(r.headers['content-type'], /json/);
  }
});
