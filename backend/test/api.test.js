import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.JWT_SECRET = 'test-secret';
const { default: app } = await import('../src/app.js');

let mongo;
let server;
let api;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await mongoose.connection.syncIndexes();
  server = app.listen(0);
  api = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
});

async function call(method, path, { token, body, fields } = {}) {
  const res = await fetch(api + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: fields ? form(fields) : JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

function form(fields) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.append(key, value);
  }
  return data;
}

async function signup(username) {
  const body = { username, email: `${username}@example.com`, password: 'password1' };
  const { data } = await call('POST', '/auth/signup', { body });
  return data.token;
}

test('signup and login', async () => {
  await signup('asha');
  const email = 'asha@example.com';

  const login = await call('POST', '/auth/login', { body: { email, password: 'password1' } });
  assert.equal(login.data.username, 'asha');

  const wrong = await call('POST', '/auth/login', { body: { email, password: 'nope' } });
  assert.equal(wrong.status, 401);

  const injected = await call('POST', '/auth/login', {
    body: { email: { $gt: '' }, password: 'password1' },
  });
  assert.equal(injected.status, 400);

  const duplicate = await call('POST', '/auth/signup', {
    body: { username: 'other', email, password: 'password1' },
  });
  assert.equal(duplicate.status, 409);
});

test('a post needs text or an image, not both', async () => {
  const token = await signup('ravi');
  const photo = new Blob(['fake-bytes'], { type: 'image/png' });
  const create = (fields) => call('POST', '/posts', { token, fields });

  assert.equal((await create({ text: '   ' })).status, 400);
  assert.equal((await create({ image: new Blob(['x'], { type: 'text/html' }) })).status, 400);
  assert.equal((await create({ text: 'just words' })).data.hasImage, false);

  const { data } = await create({ image: photo });
  assert.equal(data.hasImage, true);
  const image = await fetch(`${api}/posts/${data._id}/image`);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(await image.text(), 'fake-bytes');

  const guest = await call('POST', '/posts', { fields: { text: 'hi' } });
  assert.equal(guest.status, 401);
});

test('likes count once per person and comments keep the username', async () => {
  const token = await signup('meera');
  const { data: post } = await call('POST', '/posts', { token, fields: { text: 'hello' } });
  const path = `/posts/${post._id}`;

  await call('PUT', `${path}/like`, { token });
  const liked = await call('PUT', `${path}/like`, { token });
  assert.equal(liked.data.likeCount, 1);
  assert.deepEqual(liked.data.likedBy, ['meera']);
  const unliked = await call('DELETE', `${path}/like`, { token });
  assert.equal(unliked.data.likeCount, 0);

  const blank = await call('POST', `${path}/comments`, { token, body: { text: ' ' } });
  assert.equal(blank.status, 400);
  await call('POST', `${path}/comments`, { token, body: { text: 'first' } });
  const second = await call('POST', `${path}/comments`, { token, body: { text: 'second' } });
  assert.equal(second.data.text, 'second');
  const thread = await call('GET', `${path}/comments`);
  assert.deepEqual(
    thread.data.map(({ username, text }) => [username, text]),
    [
      ['meera', 'first'],
      ['meera', 'second'],
    ],
  );
});

test('pages never repeat a post, even when new ones arrive', async () => {
  const token = await signup('kabir');
  const publish = (text) => call('POST', '/posts', { token, fields: { text } });
  for (let i = 0; i < 12; i++) {
    await publish(`post ${i}`);
  }

  const first = await call('GET', '/posts');
  assert.equal(first.data.posts.length, 10);
  await publish('arrived mid-scroll');
  const next = await call('GET', `/posts?before=${first.data.nextCursor}`);

  const ids = [...first.data.posts, ...next.data.posts].map((post) => post._id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(next.data.nextCursor, null);
});

test('only two collections exist', async () => {
  const collections = await mongoose.connection.db.listCollections().toArray();
  assert.deepEqual(collections.map(({ name }) => name).sort(), ['posts', 'users']);
});
