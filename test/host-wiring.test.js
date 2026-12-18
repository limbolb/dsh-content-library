import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { apply } from '../index.js';

const OWNER = { principal: { kind: 'owner' } };
const GUEST = { principal: { kind: 'guest' } };

function mount(config, options = {}) {
  let registered = null;
  const ctx = {
    connection: {
      rpc: {
        handle(channel, handler) {
          registered = { channel, handler };
          return () => {};
        },
      },
    },
    effect(fn) {
      fn();
      return () => {};
    },
    fiber: options.fiber,
    get(name) {
      return name === 'configEditor' ? options.configEditor : undefined;
    },
  };
  apply(ctx, config);
  assert.ok(registered, 'apply must register an RPC channel');
  return {
    channel: registered.channel,
    call(endpoint, payload, ...peerArg) {
      return registered.handler(endpoint, payload, undefined, peerArg.length ? peerArg[0] : OWNER);
    },
  };
}

async function makeLibrary() {
  const root = await mkdtemp(join(tmpdir(), 'content-library-wiring-'));
  const library = join(root, 'library');
  await mkdir(join(library, 'entries', 'one'), { recursive: true });
  await writeFile(join(library, 'index.json'), JSON.stringify({
    entries: [{ id: 'one', title: 'One', category: 'cat', tags: ['t'], summary: 'sum' }],
  }));
  await writeFile(join(library, 'entries', 'one', 'content.md'), '## 原文\n\nbody');
  return { root, library };
}

test('apply registers /content-library and reports unconfigured settings', async () => {
  const { channel, call } = mount({});
  assert.equal(channel, '/content-library');

  const settings = await call('settings', {});
  assert.equal(settings.ok, true);
  assert.equal(settings.value.configured, false);

  const entries = await call('entries', {});
  assert.equal(entries.ok, false);
  assert.equal(entries.error.details.reason, 'not-configured');

  const unknown = await call('nope', {});
  assert.equal(unknown.ok, false);
  assert.equal(unknown.error.details.reason, 'invalid-request');
});

test('only the local owner peer may call the content RPC', async () => {
  const { call } = mount({});
  const denied = await call('settings', {}, GUEST);
  assert.equal(denied.ok, false);
  assert.equal(denied.error.details.reason, 'forbidden');
  assert.equal(denied.error.details.status, 403);

  const noPeer = await call('settings', {}, undefined);
  assert.equal(noPeer.ok, false);
  assert.equal(noPeer.error.details.reason, 'forbidden');
});

test('configured channel serves entries and reports settings problems', async () => {
  const { root, library } = await makeLibrary();
  try {
    const { call } = mount({ libraryDir: library, exportDir: '' });
    const settings = await call('settings', {});
    assert.equal(settings.ok, true);
    assert.equal(settings.value.configured, true);
    assert.equal(settings.value.problem, '');

    const entries = await call('entries', {});
    assert.equal(entries.ok, true);
    assert.equal(entries.value.total, 1);
    assert.equal(entries.value.entries[0].title, 'One');

    const missing = await call('entry', { id: 'missing' });
    assert.equal(missing.ok, false);
    assert.equal(missing.error.details.reason, 'entry-not-found');

    // Saving settings requires the profile config editor; without it the RPC
    // must fail with an explicit reason rather than pretending it saved.
    const save = await call('saveSettings', { libraryDir: library, exportDir: '' });
    assert.equal(save.ok, false);
    assert.equal(save.error.details.reason, 'settings-unavailable');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('saveSettings persists validated folders through the config editor', async () => {
  const { root, library } = await makeLibrary();
  try {
    let edited = null;
    let received = null;
    const configEditor = {
      async edit(entry, change) {
        edited = entry;
        received = change({ keepMe: true });
        return undefined;
      },
    };
    const { call } = mount({}, { fiber: { entry: { id: 'content-library' } }, configEditor });
    const save = await call('saveSettings', { libraryDir: library, exportDir: '' });
    assert.equal(save.ok, true);
    assert.equal(save.value.configured, true);
    assert.equal(save.value.libraryDir, library);
    assert.equal(save.value.effectiveExportDir, join(root, 'exports'));
    assert.equal(edited.id, 'content-library');
    assert.equal(received.keepMe, true);
    assert.equal(received.libraryDir, library);
    assert.equal(received.exportDir, '');

    const invalid = await call('saveSettings', { libraryDir: join(root, 'nope'), exportDir: '' });
    assert.equal(invalid.ok, false);
    assert.equal(invalid.error.details.reason, 'missing-dir');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('settings endpoint reports missing library folders without throwing', async () => {
  const missing = join(tmpdir(), 'does-not-exist-content-library');
  const { call } = mount({ libraryDir: missing });
  const settings = await call('settings', {});
  assert.equal(settings.ok, true);
  assert.equal(settings.value.configured, true);
  assert.equal(settings.value.problem, 'missing-dir');
  assert.equal(settings.value.problemPath, missing);
});
