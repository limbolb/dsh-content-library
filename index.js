/**
 * Host half of the Content Library plugin.
 *
 * The plugin exposes one authenticated Connection RPC channel (`/content-library`)
 * and serves a local, read-only content library whose format is described in
 * docs/DATA_FORMAT.md. The library directory and the export directory are
 * plugin settings; the "saveSettings" endpoint persists them through the
 * profile's config editor, so the plugin ships without any personal paths.
 */
import {
  LibraryError,
  RPC_CHANNEL,
  handleEntries,
  handleEntry,
  handleExport,
  handleImage,
  handleSettings,
  readSettings,
  validateSettingsInput,
} from './src/library.js';

function textParam(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.length > 0 ? String(value[0] ?? '') : '';
  return value === null || value === undefined ? '' : String(value);
}

async function saveSettings(ctx, payload) {
  const validated = await validateSettingsInput({
    libraryDir: payload.libraryDir,
    exportDir: payload.exportDir,
  });
  const entry = ctx.fiber && ctx.fiber.entry ? ctx.fiber.entry : undefined;
  const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined;
  if (!entry || !editor || typeof editor.edit !== 'function') {
    throw new LibraryError('settings-unavailable', 'This profile cannot save plugin settings.', 500);
  }
  await editor.edit(entry, current => {
    const base = current && typeof current === 'object' ? current : {};
    return {
      ...base,
      libraryDir: validated.libraryDir,
      exportDir: validated.exportDir,
    };
  });
  return handleSettings(validated);
}

function rpcFailure(error) {
  if (error instanceof LibraryError) {
    return {
      ok: false,
      error: {
        code: 'library-error',
        message: error.message,
        details: {
          status: error.status,
          reason: error.reason,
          ...(error.details || {}),
        },
      },
    };
  }
  return {
    ok: false,
    error: {
      code: 'internal-error',
      message: `Content library error: ${error && error.message ? error.message : String(error)}`,
      details: { status: 500, reason: 'internal' },
    },
  };
}

function isOwnerPeer(peer) {
  return !!peer && !!peer.principal && peer.principal.kind === 'owner';
}

async function handleRpc(ctx, config, endpoint, payload) {
  try {
    const params = payload && typeof payload === 'object' ? payload : {};
    const settings = readSettings(config);
    if (endpoint === 'settings') return { ok: true, value: await handleSettings(settings) };
    if (endpoint === 'saveSettings') {
      return { ok: true, value: await saveSettings(ctx, {
        libraryDir: textParam(params.libraryDir),
        exportDir: textParam(params.exportDir),
      }) };
    }
    if (endpoint === 'entries') return { ok: true, value: await handleEntries(settings, params) };
    if (endpoint === 'entry') return { ok: true, value: await handleEntry(settings, textParam(params.id)) };
    if (endpoint === 'image') {
      return { ok: true, value: await handleImage(settings, textParam(params.id), textParam(params.file)) };
    }
    if (endpoint === 'export') {
      return { ok: true, value: await handleExport(settings, textParam(params.id), textParam(params.locale)) };
    }
    throw new LibraryError('invalid-request', 'Unknown content library endpoint.', 404);
  } catch (error) {
    return rpcFailure(error);
  }
}

// The RPC channel is mounted on the WebServer as a prefixed route, so Cordis
// waits for the Web carrier before this plugin registers the channel.
export const inject = ['connection', 'webServer'];

/**
 * Register the authenticated content RPC channel for this plugin's lifetime.
 * @param ctx Host plugin context.
 * @param config Row config: `{ libraryDir?: string, exportDir?: string }`.
 */
export function apply(ctx, config = {}) {
  ctx.effect(
    () => ctx.connection.rpc.handle(RPC_CHANNEL, (endpoint, payload, _signal, peer) => {
      if (!isOwnerPeer(peer)) {
        return rpcFailure(new LibraryError('forbidden', 'The content library is available only to the local owner.', 403));
      }
      return handleRpc(ctx, config, endpoint, payload);
    }),
    'content-library: content RPC',
  );
}
