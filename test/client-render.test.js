import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const clientPath = join(here, '..', 'client.js');

async function loadClient() {
  const source = await readFile(clientPath, 'utf8');
  let definition = null;
  const window = {
    __ModuleLoader__: {
      load(def) {
        definition = def;
      },
    },
  };
  // eslint-disable-next-line no-new-func
  new Function('window', source)(window);
  return { definition, source };
}


/** Tiny hook runtime: enough to render the page, run effects, and re-render. */
function createRuntime() {
  let states = [];
  let refs = [];
  let effectSlots = [];
  let stateIndex = 0;
  let refIndex = 0;
  let effectIndex = 0;
  let dirty = false;
  let tree = null;
  let currentComponent = null;
  let currentProps = null;

  function renderOnce() {
    stateIndex = 0;
    refIndex = 0;
    effectIndex = 0;
    dirty = false;
    tree = currentComponent(currentProps);
    return tree;
  }

  function runEffects() {
    for (let i = 0; i < effectSlots.length; i += 1) {
      const slot = effectSlots[i];
      const deps = slot.deps;
      const prev = slot.prevDeps;
      const changed = !prev || !deps || deps.length !== prev.length
        || deps.some((value, index) => !Object.is(value, prev[index]));
      if (!changed) continue;
      if (typeof slot.cleanup === 'function') slot.cleanup();
      slot.prevDeps = deps;
      const cleanup = slot.fn();
      slot.cleanup = typeof cleanup === 'function' ? cleanup : undefined;
    }
  }

  const React = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) {
      return { type, props: props || {}, children };
    },
    useState(initial) {
      const index = stateIndex++;
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
      const setState = value => {
        const next = typeof value === 'function' ? value(states[index]) : value;
        if (!Object.is(next, states[index])) {
          states[index] = next;
          dirty = true;
        }
      };
      return [states[index], setState];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn, deps) {
      const index = effectIndex++;
      if (!effectSlots[index]) effectSlots[index] = { fn, deps, prevDeps: undefined, cleanup: undefined };
      else {
        effectSlots[index].fn = fn;
        effectSlots[index].deps = deps;
      }
    },
    useRef(initial) {
      const index = refIndex++;
      if (!(index in refs)) refs[index] = { current: initial };
      return refs[index];
    },
  };

  async function flush(max = 30) {
    for (let i = 0; i < max; i += 1) {
      if (dirty || tree === null) renderOnce();
      runEffects();
      await new Promise(resolve => setTimeout(resolve, 8));
      if (!dirty) return tree;
    }
    return tree;
  }

  return {
    React,
    setComponent(component, props) {
      currentComponent = component;
      currentProps = props;
      tree = null;
    },
    flush,
    get tree() {
      return tree;
    },
  };
}

function collectText(node) {
  if (node === null || node === undefined || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(collectText).join(' ');
  // Expand function components (e.g. EntryDetail, PanelIcon) inline. They do
  // not use hooks directly, so this is safe for text extraction in the test.
  if (typeof node.type === 'function') return collectText(node.type(node.props || {}));
  if (node.children) return node.children.map(collectText).join(' ');
  return '';
}

function findButtons(node, text, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) findButtons(item, text, out);
    return out;
  }
  if (node.type === 'button' && collectText(node).includes(text)) out.push(node);
  if (node.children) {
    for (const child of node.children) findButtons(child, text, out);
  }
  return out;
}

async function mountPage(connectionResponses) {
  const { definition } = await loadClient();
  const runtime = createRuntime();
  const plugin = definition.factory(name => {
    if (name === 'react') return runtime.React;
    throw new Error('unexpected require: ' + name);
  });
  let mainRegistration = null;
  const ctx = {
    effect(fn) { fn(); return () => {}; },
    locale: {
      register() { return () => {}; },
      bind() { return (key, params) => params ? key + JSON.stringify(params) : key; },
    },
    slots: {
      inject(_name, cb) { return cb(); },
      register(options, component) {
        if (options.name === 'main') mainRegistration = { options, component };
        return () => {};
      },
    },
    connection: {
      rpc: {
        async call(_root, endpoint, payload) {
          const response = connectionResponses(endpoint, payload) ?? {};
          if (response && response.__rpcFailure) return { ok: false, error: response.__rpcFailure };
          return { ok: true, value: response };
        },
      },
    },
    uiWorkspace: {},
    layout: {},
  };
  plugin.apply(ctx);
  // Prefix translations so the test can tell a real dictionary hit from a
  // missing-key fallback (localizeError compares template against the key).
  const page = mainRegistration.component({ t: (key, params) => 'T:' + key + (params ? JSON.stringify(params) : '') });
  runtime.setComponent(page.type, page.props);
  await runtime.flush();
  return runtime;
}

const entriesPayload = {
  total: 1,
  matched: 1,
  updatedAt: '',
  entries: [{
    id: 'e1',
    title: 'Alpha entry',
    summary: 'Alpha summary',
    category: 'research',
    tags: ['design'],
    publishedAt: '2026-01-02T00:00:00.000Z',
  }],
  facets: { categories: ['research'], tags: ['design'] },
};

const detailPayload = {
  entry: {
    id: 'e1',
    title: 'Alpha entry',
    summary: 'Alpha summary',
    keyPoints: ['key point'],
    actions: ['action'],
    images: [],
    original: 'Original body',
    category: 'research',
    tags: ['design'],
    source: {},
  },
};

test('unconfigured library shows the setup prompt and opens the settings dialog', async () => {
  const runtime = await mountPage(endpoint => {
    if (endpoint === 'settings') {
      return { configured: false, libraryDir: '', exportDir: '', effectiveExportDir: '', problem: '' };
    }
    return {};
  });
  const text = collectText(runtime.tree);
  assert.match(text, /notConfiguredTitle/);
  assert.match(text, /notConfiguredText/);

  const settingsButtons = findButtons(runtime.tree, 'openSettings');
  assert.ok(settingsButtons.length > 0, 'setup prompt should offer the settings button');
  settingsButtons[0].props.onClick();
  await runtime.flush();
  const dialogText = collectText(runtime.tree);
  assert.match(dialogText, /settingsTitle/);
  assert.match(dialogText, /libraryDirLabel/);
  assert.match(dialogText, /exportDirLabel/);
});

test('settings read failure shows a retry state, not the unconfigured prompt', async () => {
  const runtime = await mountPage(endpoint => {
    if (endpoint === 'settings') {
      return {
        __rpcFailure: {
          code: 'library-error',
          message: 'boom',
          details: { status: 500, reason: 'internal' },
        },
      };
    }
    return {};
  });
  const text = collectText(runtime.tree);
  assert.match(text, /settingsLoadError/);
  assert.match(text, /err_internal/);
  assert.match(text, /retry/);
  assert.doesNotMatch(text, /notConfiguredTitle/);
});

test('a configured library with a problem shows the problem state, not the setup prompt', async () => {
  const runtime = await mountPage(endpoint => {
    if (endpoint === 'settings') {
      return {
        configured: true,
        libraryDir: '/data/library',
        exportDir: '',
        effectiveExportDir: '/data/exports',
        problem: 'missing-index',
        problemPath: '/data/library',
      };
    }
    if (endpoint === 'entries') {
      throw new Error('entries must not be requested while the library has a problem');
    }
    return {};
  });
  const text = collectText(runtime.tree);
  assert.match(text, /problemTitle/);
  assert.match(text, /err_missing-index/);
  assert.doesNotMatch(text, /notConfiguredTitle/);
});

test('configured library renders the list and the entry detail', async () => {
  const runtime = await mountPage((endpoint, payload) => {
    if (endpoint === 'settings') {
      return { configured: true, libraryDir: '/data/library', exportDir: '', effectiveExportDir: '/data/exports', problem: '' };
    }
    if (endpoint === 'entries') return entriesPayload;
    if (endpoint === 'entry') return detailPayload;
    return {};
  });
  const text = collectText(runtime.tree);
  assert.match(text, /Alpha entry/);
  assert.match(text, /Alpha summary/);

  const cards = findButtons(runtime.tree, 'Alpha entry');
  const card = cards.find(node => node.props.className && String(node.props.className).includes('clib-card'));
  assert.ok(card, 'entry card should render');
  card.props.onClick();
  await runtime.flush();
  const after = collectText(runtime.tree);
  assert.match(after, /Original body/);
});
