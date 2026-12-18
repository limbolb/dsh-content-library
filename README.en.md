# dsh-content-library

A local-first content library reader for DeepSeek Harness (DSH). It adds a persistent **Content library** entry to the left sidebar and reads a library folder you choose: search, read, cite, and export entries stored as Markdown with `index.json`.

[中文 README](README.md)

## Features

- **Search**: full-text keyword search over title, summary, tags, and `content.md`; filter by category, tag, and date range.
- **Read**: an entry page shows the summary, key points, suggested actions, original text, and local images; click an image to enlarge it.
- **Cite**: select multiple entries to summarize them, open a new chat with the entries as the prompt, or copy a citation block.
- **Export**: copy one entry (with its images) into the export folder and generate a standalone `article.html` using the current UI language. An existing folder that the plugin did not create is never deleted; a name clash uses a `-2`, `-3`, … suffix instead.
- **Settings**: use **Settings** in the page header to choose the library folder and an optional export folder; changes apply immediately after saving.
- **Refresh**: click **Refresh** to pick up entries added since the last read, without restarting DSH.

## Installation

Install `dsh-content-library` from the DSH plugin marketplace, or install this local folder through the DSH plugin manager before publishing.

First use:

1. Open **Content library** in the left sidebar.
2. Click **Settings** in the page header and enter the library folder (it must contain `index.json` and `entries/`).
3. Leave the export folder empty to use a sibling `exports/` folder, or choose another folder (it must not overlap the library folder).
4. Save; entries load automatically.

The library format is documented in [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md); `test/library.test.js` builds a minimal library.

## Permissions and privacy

- The plugin makes no network requests of its own. Citing entries or summarizing selected entries places their text into a new chat prompt; once you send that chat, the text is sent to your configured model provider as part of DSH's model request.
- Reads only the library folder you choose. Entry ids and image paths are validated; images must stay inside the entry folder.
- Writes only the export output when you click **Export** (never deleting folders the plugin did not create), and the two folder settings to the current profile's plugin configuration when you save settings.
- The RPC channel is restricted to the local owner; other authenticated peers are refused.
- Unloading the plugin removes the sidebar entry and page; settings and exported files remain.

## Compatibility

- DSH: `^0.3.0-rc.2` (`engines.dsh` in `package.json`).
- Node.js: >= 20. The plugin has no third-party dependencies.

## Development

```sh
npm test          # node:test: search/filter/detail/image/export/path checks
npm run check     # syntax check for the three JS files
npm pack --dry-run
```

Layout:

- `index.js` — Host half: authenticated Connection RPC on `/content-library`, settings persistence.
- `src/library.js` — DSH-independent Node core, unit-testable.
- `client.js` — browser module registering the sidebar entry and main page (React is provided by DSH).
- `locale/*.json` — bilingual title, description, and detail document for the plugin manager.
- `docs/` — data format, preview image, publishing steps.

## Publishing

See [docs/PUBLISHING.md](docs/PUBLISHING.md). Repository: <https://github.com/limbolb/dsh-content-library>; the `repository` field in `package.json` points to it. npm package: <https://www.npmjs.com/package/dsh-content-library> (published).

## License

MIT
