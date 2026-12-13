import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PACK_ROLE_ID, SESSION_SECONDS, authorizeUrl, loadPackAuth, memberHasRole, readSession, signSession,
} from '../src/lib/packAuth.ts';

const config = loadPackAuth({ DISCORD_CLIENT_SECRET: 'test-secret-value' });
const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
const discord = (memberReply) => async (url) =>
  url.endsWith('/oauth2/token') ? reply(200, { access_token: 'abc' }) : memberReply;

test('sign-in is off without a client secret', () => {
  assert.equal(loadPackAuth({}), null);
});

test('the authorize link asks for the role scope and returns to this site', () => {
  const url = new URL(authorizeUrl(config, 'xyz'));
  assert.equal(url.searchParams.get('scope'), 'identify guilds.members.read');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://creatorsplash.net/api/packs/callback');
  assert.equal(url.searchParams.get('state'), 'xyz');
});

test('a session is accepted until it expires', () => {
  const token = signSession(config, 1000);
  assert.equal(readSession(config, token, 1000), true);
  assert.equal(readSession(config, token, 1000 + SESSION_SECONDS * 1000 + 1), false);
});

test('a changed or forged session is refused', () => {
  const [expiry, mac] = signSession(config, 1000).split('.');
  assert.equal(readSession(config, `${Number(expiry) + 1}.${mac}`, 1000), false);
  const other = loadPackAuth({ DISCORD_CLIENT_SECRET: 'a-different-secret' });
  assert.equal(readSession(config, signSession(other, 1000), 1000), false);
  for (const bad of [undefined, '', 'x', '1.2.3']) assert.equal(readSession(config, bad, 1000), false);
});

test('only members holding the role get in', async () => {
  assert.equal(await memberHasRole(config, 'code', discord(reply(200, { roles: ['1', PACK_ROLE_ID] }))), true);
  assert.equal(await memberHasRole(config, 'code', discord(reply(200, { roles: ['1'] }))), false);
  assert.equal(await memberHasRole(config, 'code', discord(reply(404, {}))), false);
});

test('a Discord failure is an error, not a refusal', async () => {
  await assert.rejects(memberHasRole(config, 'code', discord(reply(500, {}))));
  await assert.rejects(memberHasRole(config, 'code', async () => reply(401, {})));
});
