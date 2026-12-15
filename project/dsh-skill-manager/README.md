# DSH Skill Manager

A standalone DSH desktop plugin that runs the SkillMergeStudio engine and adds a native Skill management page to DSH settings. The original desktop/web application remains unchanged.

## What it does

- Add, edit, search, enable, copy, and remove Markdown skills.
- Keep plugin name, summary, tags, review status, and source URL in a separate catalog.
- Import individual `SKILL.md` files or a JSON backup; export the catalog as JSON.
- Store data in `$DSH_HOME/data/dsh-skill-manager/catalog.json`, or `~/.dsh/data/dsh-skill-manager/catalog.json` when `DSH_HOME` is not set.
- Launch the original SkillMergeStudio Python engine inside the DSH plugin lifecycle and proxy its scan, skill-list, category, platform, merge-preview, merge, job, and history APIs.
- Keep engine data separate under `$DSH_HOME/data/skillmerge-studio`.

The plugin catalog remains informational only: it does not install, enable, or modify other DSH plugins. Skills are not automatically injected into model requests or executed. The packaged plugin requires Python 3.9+ on the desktop.

## Package layout

- `catalog/dsh-plugin.json` — DSH plugin manifest.
- `index.js` — registers the authenticated local catalog API with the DSH host.
- `client.js` — contributes the management page to DSH settings.
- `src/` — DSH API, local catalog storage, and a supervised Python engine.
- `engine-source/` — vendored Python modules, web assets, and platform definitions for standalone development; npm packages receive a generated `.engine-bundle/`.

The plugin registers an authenticated `webServer` route and a settings section. The Python engine binds only to `127.0.0.1`; the plugin proxies only an explicit allowlist of the engine's application API paths.

## Development

From this directory:

```bash
npm test
node scripts/package-engine.mjs
node --check index.js
node --check src/engine.js
node --check src/api.js
node --check src/store.js
node --check client.js
```

`npm pack` automatically bundles the engine from `engine-source/` when present, or from the neighboring `project/` source tree in the monorepo. The client expects DSH's `react`, `slots`, and `locale` services. Installation and runtime loading still depend on the target DSH build's plugin loader.
