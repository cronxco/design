# @cronxco/design

Spark's tokens, daisyUI themes, glyph names and design rules, plus a read-only MCP server that serves them to agents.

**For people**: open [`docs/index.html`](docs/index.html) in a browser. It shows every component live in light and dark, with the colours, type, spacing and glyphs. [`docs/rules.html`](docs/rules.html) has every design rule in full.

## Use it

**Apps that build Tailwind** (`npm i -D @cronxco/design`):

```css
@import "tailwindcss";
@import "@cronxco/design/fonts.css";
@import "@cronxco/design/theme.css";
```

`theme.css` also loads the daisyUI plugin, so remove the app's own `@plugin "daisyui"` block. Also import `@cronxco/design/fonts.css`, which self-hosts Comfortaa, Allo and PT Mono, and remove any Google Fonts link for them.

**Apps that load daisyUI from a CDN**: load `dist/cdn.css` after daisyUI, at a pinned version. It is plain CSS and defines its own classes for the domain colours.

**Spark iOS**: add this repository as a Swift package and `import CronxDesign`. Names are prefixed (`CronxColor`, `CronxPalette`, `CronxSpacing`, `CronxRadius`, `CronxGlyph`), so they can sit beside SparkUI's during the move.

**Claude Code**, in `.mcp.json`:

```json
{ "mcpServers": { "design": { "command": "npx", "args": ["--no-install", "cronx-design-mcp"] } } }
```

| Tool | Use it for |
| --- | --- |
| `get_tokens` | A value, and the class to use for it |
| `get_rules` | The rules for a component, by section or search |
| `get_example` | Correct markup in Blade or Jinja |

## Change it

Edit only `tokens.json`, `glyphs.json`, `DESIGN_LANGUAGE.md`, `examples/` and `src/`. Then run:

```sh
npm run build
npm test
```

Commit the regenerated `Sources/`, `Package.swift` and `docs/`. `dist/` is built when the package is packed.

- A new example also needs sample data and a place in `guide/samples.json`. The build stops if it is missing.
- Removing or renaming a token is a major version. Changing a value is a minor version.
- Section numbers in `DESIGN_LANGUAGE.md` are part of the MCP interface. Do not reuse one.

## Release it

Change the version in a pull request with `npm version <major|minor|patch> --no-git-tag-version`, then run `npm run build`, because the guide shows the version. When it merges to `main`, `release.yml` runs the checks, publishes to npm and adds the matching Git tag. Merges that leave the version alone publish nothing.

## Licences

The package is under the MIT licence. The bundled fonts (Comfortaa, Allo, PT Mono) are under the SIL Open Font License 1.1, with their texts in `fonts/`. `dist/THIRD_PARTY_LICENSES.txt` covers the packages bundled into the MCP server. The npm package includes Font Awesome icon names only. The guide in `docs/` embeds icons from Font Awesome Free, under CC BY 4.0.
