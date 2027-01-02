import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { source, modes, resolve, domains, inks } from '../scripts/tokens.mjs'
import { contrast } from '../scripts/color.mjs'

const root = new URL('../', import.meta.url).pathname
const read = (p) => readFileSync(root + p, 'utf8')
const examples = JSON.parse(read('dist/examples.json'))
const rules = JSON.parse(read('dist/rules.json'))

test('every alias resolves in both themes', () => {
  for (const t of source.color.tokens) for (const m of modes) assert.ok(resolve(t.name, m))
})

test('text pairings reach 4.5:1', () => {
  const pairs = [
    ...['slate', 'slate-muted', 'highlight', 'main-value', ...inks].flatMap((t) => ['base-100', 'base-200', 'base-300', 'base-raised'].map((g) => [t, g])),
    ...['primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error'].map((r) => [`${r}-content`, r]),
    ...domains.flatMap((d) => ['base-100', 'base-raised'].map((g) => [`domain-${d}-ink`, g])),
    ...domains.map((d) => [`domain-${d}-content`, `domain-${d}`]),
    ...domains.flatMap((d) => ['slate', 'slate-muted'].map((t) => [t, `domain-${d}-wash`])),
  ]
  const low = pairs.flatMap(([f, b]) => modes.map((m) => [f, b, m, contrast(resolve(f, m), resolve(b, m))])).filter((x) => x[3] < 4.5)
  assert.deepEqual(low.map(([f, b, m, c]) => `${f} on ${b} (${m}) ${c.toFixed(2)}`), [])
})

test('fonts and committed Swift exist', () => {
  for (const f of source.type.fonts) assert.ok(existsSync(root + f.file), f.file)
  assert.match(read('Sources/CronxDesign/Colors.swift'), /static let spark5/)
})

test('no reference to a font that is not bundled', () => {
  const bundled = source.type.fonts.map((f) => f.family)
  for (const k of ['display', 'sans', 'serif', 'mono']) assert.ok(bundled.includes(source.type.families[k].match(/"(.+?)"/)[1]), k)
  for (const f of ['theme', 'cdn', 'fonts']) assert.doesNotMatch(read(`dist/${f}.css`), /Nunito|PT Mono/)
  for (const f of ['theme', 'cdn']) assert.match(read(`dist/${f}.css`), /tabular-nums/)
})

test('cdn.css is plain CSS', () => {
  assert.doesNotMatch(read('dist/cdn.css').replace(/\/\*[^]*?\*\//g, ''), /@(apply|theme|utility|plugin|import)/)
})

test('examples follow the rules and cite real sections', () => {
  const ids = new Set(rules.map((r) => r.id))
  const banned = [/base-content\/(?!70)\d+/, /\bshadow(?!-(?:resting|raised|floating)\b)/, /\bcronx-\w+-\d/, /wand-magic|sparkles/, /[·§]/, /border-[lt]-\d/, /\b(?:text|bg)-(?:red|blue|green|gray|purple|orange)-\d/, /name="o-/]
  for (const e of examples) {
    for (const r of e.rules) assert.ok(ids.has(r), `${e.name} cites ${r}`)
    for (const s of ['blade', 'jinja']) for (const b of banned) assert.doesNotMatch(e[s], b, `${e.name} ${s}`)
  }
})

test('theme.css compiles through one import and yields the utilities', () => {
  const dir = mkdtempSync(`${root}node_modules/.t-`)
  writeFileSync(`${dir}/in.css`, `@import "tailwindcss" source(none);\n@import "${root}dist/theme.css";\n@source "./x.html";`)
  writeFileSync(`${dir}/x.html`, '<i class="text-domain-money-ink bg-domain-media/12 text-warning-ink text-main-value bg-base-raised shadow-raised btn-primary font-display text-highlight">')
  execFileSync('npx', ['tailwindcss', '-i', `${dir}/in.css`, '-o', `${dir}/out.css`], { cwd: root, stdio: 'pipe' })
  const css = readFileSync(`${dir}/out.css`, 'utf8')
  for (const c of ['.text-domain-money-ink', '.bg-domain-media\\/12', '.text-warning-ink', '.text-main-value', '.bg-base-raised', '.shadow-raised', '.surface-card', '.hero-generated', '.btn-primary', '.font-display', '.text-highlight', '.surface-generated', 'spark-dark']) assert.ok(css.includes(c), c)
})

test('the guide shows every example, fully rendered', () => {
  const html = read('docs/index.html')
  for (const e of examples) assert.ok(html.includes(`<article id="${e.name}"`), e.name)
  const previews = html.split('class="preview').slice(1).map((x) => x.split('<details')[0]).join('')
  for (const b of [/@@/, /\{\{|\{%/, /\bundefined\b/, /&lt;(?!x-)/]) assert.doesNotMatch(previews, b)
})

test('the guide holds every rule, and its links lead somewhere', () => {
  const pages = Object.fromEntries(['index.html', 'rules.html'].map((p) => [p, read(`docs/${p}`)]))
  const ids = Object.fromEntries(Object.entries(pages).map(([p, html]) => [p, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))]))
  for (const r of rules) assert.ok(new RegExp(`<h[23] id="[^"]+">${r.id.replace('.', '\\.')}[. ]`).test(pages['rules.html']), r.id)
  for (const [page, html] of Object.entries(pages)) for (const [, file, id] of html.matchAll(/href="((?:index|rules)\.html)?#([^"]+)"/g)) assert.ok(ids[file ?? page].has(id), `${page} links to ${file ?? ''}#${id}`)
})

test('the MCP server answers, stays read-only and refuses unknown names', async () => {
  const client = new Client({ name: 'test', version: '1' })
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [`${root}dist/mcp.mjs`], cwd: tmpdir() }))
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args })
    return { error: r.isError, ...JSON.parse(r.content[0].text) }
  }
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map((t) => t.name).sort(), ['get_example', 'get_rules', 'get_tokens'])
  assert.ok(tools.every((t) => t.annotations.readOnlyHint))
  const ink = (await call('get_tokens', { name: 'domain-money-ink' })).tokens[0]
  assert.deepEqual([ink.light, ink.dark, ink.use], ['#664d00', '#ffbf00', 'text-domain-money-ink'])
  assert.equal((await call('get_tokens', { name: 'cronx-spark-5', platform: 'ios' })).tokens[0].use, 'CronxPalette.spark5')
  assert.equal((await call('get_tokens', { name: 'raised', group: 'shadow' })).tokens[0].use, 'shadow-raised')
  assert.equal((await call('get_tokens', { name: 'album', group: 'glyph' })).tokens[0].use, 'fas.music')
  assert.equal((await call('get_rules', { section: '3.2' })).sections[0].title, 'Domain colours')
  assert.ok((await call('get_rules', { query: 'empty state' })).sections.some((s) => s.id === '12.8'))
  assert.ok(JSON.stringify(await call('get_rules', { query: 'colour card text' })).length < 40000)
  assert.match((await call('get_example', { pattern: 'stat', stack: 'jinja' })).markup, /tabular-nums/)
  const bad = await call('get_tokens', { name: 'domain-monney' })
  assert.ok(bad.error && bad.closest.includes('domain-money'))
  await client.close()
})
