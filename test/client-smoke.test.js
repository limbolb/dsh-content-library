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
  // The client module is a browser script, not an ES module: run it against a
  // minimal window shim to reach its factory and dictionaries.
  // eslint-disable-next-line no-new-func
  new Function('window', source)(window);
  assert.ok(definition, 'client module must call window.__ModuleLoader__.load');
  return { definition, source };
}

function makeReact() {
  const Fragment = Symbol('Fragment');
  return {
    Fragment,
    createElement(type, props, ...children) {
      return { type, props: props || {}, children };
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect() {},
    useRef(initial) {
      return { current: initial };
    },
  };
}

function makeT(dictionaries, locale = 'zh') {
  return (key, params) => {
    const template = dictionaries[locale] && Object.prototype.hasOwnProperty.call(dictionaries[locale], key)
      ? dictionaries[locale][key]
      : key;
    if (!params) return template;
    return String(template).replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
  };
}

test('client registers a content-library panel and renders its first state', async () => {
  const { definition, source } = await loadClient();
  assert.equal(definition.id, 'dsh-content-library');

  const React = makeReact();
  const plugin = definition.factory(name => {
    if (name === 'react') return React;
    throw new Error('unexpected require: ' + name);
  });
  assert.ok(Array.isArray(plugin.inject));

  let mainRegistration = null;
  let panelRegistration = null;
  const dictionaries = {};
  const ctx = {
    effect(fn) {
      fn();
      return () => {};
    },
    locale: {
      register(ns, dicts) {
        dictionaries[ns] = dicts;
        return () => {};
      },
      bind(ns) {
        const locale = 'zh';
        return (key, params) => makeT(dictionaries[ns], locale)(key, params);
      },
    },
    slots: {
      inject(_name, callback) {
        return callback();
      },
      register(options, component) {
        if (options.name === 'main') mainRegistration = { options, component };
        if (options.name === 'sidebar.panellist') panelRegistration = { options, component };
        return () => {};
      },
    },
    connection: {},
    uiWorkspace: {},
    layout: {},
  };
  plugin.apply(ctx);

  assert.equal(mainRegistration.options.key, 'content-library');
  assert.equal(panelRegistration.options.id, 'content-library');
  assert.equal(typeof panelRegistration.options.label, 'function');
  assert.equal(panelRegistration.options.label(), '内容库');

  const t = ctx.locale.bind('contentLibrary');
  const page = mainRegistration.component({ t });
  assert.equal(page.type.name, 'LibraryPage');

  // Render the page once with initial state (settings not loaded yet).
  const tree = page.type(page.props);
  const collectText = node => {
    if (node === null || node === undefined) return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(collectText).join(' ');
    if (node.children) return node.children.map(collectText).join(' ');
    return '';
  };
  const text = collectText(tree);
  assert.match(text, /内容库/);
  assert.match(text, /正在读取设置/);

  // Every literal t('key') used in the client must exist in both dictionaries.
  const keys = new Set();
  for (const match of source.matchAll(/\bt\('([A-Za-z0-9_-]+)'/g)) keys.add(match[1]);
  for (const match of source.matchAll(/\btRef\.current\('([A-Za-z0-9_-]+)'/g)) keys.add(match[1]);
  for (const match of source.matchAll(/\btext\('([A-Za-z0-9_-]+)'/g)) keys.add(match[1]);
  const nsKeyMatch = source.match(/const NS = '([^']+)'/);
  assert.ok(nsKeyMatch);
  for (const locale of ['zh', 'en']) {
    for (const key of keys) {
      assert.ok(dictionaries[nsKeyMatch[1]][locale][key], `missing ${locale} string: ${key}`);
    }
  }
});

test('client dictionaries cover every host error reason', async () => {
  const { definition } = await loadClient();
  const { LibraryError } = await import('../src/library.js');
  const React = makeReact();
  const plugin = definition.factory(() => React);
  const dictionaries = {};
  const ctx = {
    effect(fn) { fn(); return () => {}; },
    locale: {
      register(ns, dicts) { dictionaries[ns] = dicts; return () => {}; },
      bind() { return key => key; },
    },
    slots: { inject(_name, cb) { return cb(); }, register() { return () => {}; } },
    connection: {},
    uiWorkspace: {},
    layout: {},
  };
  plugin.apply(ctx);
  const ns = Object.keys(dictionaries)[0];
  const reasons = ['not-configured', 'invalid-index', 'missing-index', 'missing-dir', 'not-a-directory',
    'entry-not-found', 'image-not-found', 'unsupported-image', 'invalid-date', 'invalid-request',
    'file-too-large', 'export-inside-library', 'settings-unavailable', 'internal',
    'forbidden', 'export-conflict'];
  for (const reason of reasons) {
    for (const locale of ['zh', 'en']) {
      assert.ok(dictionaries[ns][locale]['err_' + reason], `missing ${locale} err_${reason}`);
    }
  }
  assert.equal(new LibraryError('not-configured', 'x').reason, 'not-configured');
});
