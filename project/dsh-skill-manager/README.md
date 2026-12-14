# DSH Skill Manager

A separate DSH desktop plugin for keeping a local Skill library and a catalog of plugin references. It does not modify SkillMergeStudio.

## What it does

- Add, edit, search, enable, copy, and remove Markdown skills.
- Keep plugin name, summary, tags, review status, and source URL in a separate catalog.
- Import individual `SKILL.md` files or a JSON backup; export the catalog as JSON.
- Store data in `$DSH_HOME/data/dsh-skill-manager/catalog.json`, or `~/.dsh/data/dsh-skill-manager/catalog.json` when `DSH_HOME` is not set.

The plugin catalog is informational only: it does not install, enable, or modify other DSH plugins. Skills are not automatically injected into model requests or executed.

## Package layout

- `catalog/dsh-plugin.json` — DSH plugin manifest.
- `index.js` — registers the authenticated local catalog API with the DSH host.
- `client.js` — contributes the management page to DSH settings.
- `src/` — bounded JSON API and atomic local catalog storage.

The plugin only registers an authenticated `webServer` route and a settings section. It makes no outbound network requests and declares no additional permissions.

## Development

From this directory:

```bash
npm test
node --check index.js
node --check src/api.js
node --check src/store.js
node --check client.js
```

The client expects the DSH web shell's `react`, `slots`, and `locale` services. Install and run it using the DSH plugin loader for the target DSH build.
