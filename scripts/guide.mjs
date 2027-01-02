// Builds docs/: two self-contained pages. index.html renders the real examples with the real theme; rules.html is DESIGN_LANGUAGE.md.
// Run after build.mjs, which writes dist/.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { buildSync } from 'esbuild'
import nunjucks from 'nunjucks'
import { marked } from 'marked'
import { source, glyphs, resolve, domains, ramps } from './tokens.mjs'
import { contrast, parse } from './color.mjs'

const root = new URL('../', import.meta.url).pathname
const read = (p) => readFileSync(root + p, 'utf8')
const safe = (s) => new nunjucks.runtime.SafeString(s)
const fa = 'node_modules/@fortawesome/fontawesome-free/svgs/solid/'
const icon = (name, cls) => {
  const svg = read(`${fa}${name}.svg`)
  return safe(`<svg class="${cls}" viewBox="${svg.match(/viewBox="([^"]+)"/)[1]}" fill="currentColor" aria-hidden="true">${svg.match(/<path[^]*?\/>/g).join('')}</svg>`)
}
const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(`${root}guide`), { autoescape: true, throwOnUndefined: false })
env.addGlobal('icon', icon)

const examples = new Map(JSON.parse(read('dist/examples.json')).map((e) => [e.name, e]))
const rules = new Map(JSON.parse(read('dist/rules.json')).map((r) => [r.id, r]))
const { groups, samples } = JSON.parse(read('guide/samples.json'))
const shown = groups.flatMap((g) => g.items)
const gap = [...examples.keys()].filter((n) => !shown.includes(n) || !samples[n])
if (gap.length) throw new Error(`Add these examples to guide/samples.json: ${gap.join(', ')}`)

const rulesUrl = 'https://github.com/cronxco/design/blob/main/DESIGN_LANGUAGE.md'
const slug = (r) => r.body.split('\n')[0].replace(/^#+ /, '').toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/ /g, '-')
const ruleLink = (id) => ({ id, title: rules.get(id).title, url: `rules.html#${slug(rules.get(id))}` })

// Fields named *_html hold markup the app has already sanitised.
const trusted = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, k.endsWith('_html') ? safe(v) : v]))
const render = (name) => {
  const { data, wrap = '', tag = 'div' } = samples[name]
  return `<${tag} class="${wrap}">${data.map((d) => env.renderString(examples.get(name).jinja, trusted(d))).join('\n')}</${tag}>`
    // The guide has its own h1, so a page title in a preview sits below the component's heading.
    .replace(/<h1\b/g, '<div role="heading" aria-level="4"').replaceAll('</h1>', '</div>')
}
// Each preview appears twice, and the page's own menus use the same components, so ids in previews need their own names.
const ids = (html, theme) => html.replace(/\b(id|for|aria-describedby|aria-labelledby|popovertarget)="([^"]+)"/g, (_, a, v) => `${a}="${v.split(' ').map((id) => `${id}-${theme}`).join(' ')}"`)
  .replace(/(<input type="radio" name="[^"]+)"/g, `$1-${theme}"`)
const component = (name) => {
  const e = examples.get(name), html = render(name)
  return { ...e, title: name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()), light: safe(ids(html, 'light')), dark: safe(ids(html, 'dark')), links: e.rules.map(ruleLink), note: safe(marked.parseInline(e.notes.replace(/ ?Jinja: `icon\(.*$/, '').replace(/<[^>]+>/g, '`$&`'))) }
}

const hex = (v) => (v.startsWith('#') ? v : `#${parse(v).rgb.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('')}`)
const both = (n) => ({ light: hex(resolve(n, 'light')), dark: hex(resolve(n, 'dark')) })
const ratio = (f, b) => ['light', 'dark'].map((m) => contrast(resolve(f, m), resolve(b, m)).toFixed(1))
const roleUse = {
  primary: 'The main button, the active tab, progress', accent: 'Links on their own, and disclosure controls',
  success: 'Good, healthy, done', warning: 'Needs attention', error: 'Failed, overdue or owed', info: 'In progress, or worth knowing',
}
const roles = Object.entries(roleUse).map(([name, use]) => ({ name, use, ...both(name), on: both(`${name}-content`), ratio: ratio(`${name}-content`, name) }))
const domain = domains.map((name) => ({ name, glyph: glyphs.icons[name], ...both(`domain-${name}`), ink: both(`domain-${name}-ink`), ratio: ratio(`domain-${name}-ink`, 'base-100') }))
const ramp = Object.entries(Object.groupBy(ramps, (t) => t.name.split('-')[1])).map(([name, steps]) => ({
  name: `cronx-${name}`, steps: steps.map((t) => ({ n: t.name.split('-')[2], hex: t.value, ink: contrast('#ffffff', t.value) >= 4.5 ? '#ffffff' : '#011627' })),
}))

const list = (id, re) => [...rules.get(id).body.matchAll(re)]
const md = (s) => safe(marked.parseInline(s).replace(/href="#([^"]*)"/g, 'href="rules.html#$1"'))
const principles = list('1', /^\d+\. \*\*(.+?)\*\* (.+)$/gm).map(([, title, text]) => ({ title: title.replace(/\.$/, ''), text: md(text) }))
const checklist = list('15', /^- \[ \] (.+)$/gm).map(([, t]) => md(t))
const typeSample = { 'Detail page main value': '7h 55m', 'Detail page title': 'Resting heart rate', 'Card main value': '8,412', 'Compact card main value': '£24.80', 'Section title': 'Linked blocks (5)', 'Reading text': 'You slept longer than usual this week.', 'Card title, list item title': 'Morning run', Body: 'You slept longer than usual.', 'Details, card label': 'Sleep, 2 hours ago' }
const scale = list('4', /^\| ([^|]+) \| `([^`]+)`.*\|$/gm).filter(([, n]) => typeSample[n]).map(([, name, classes]) => ({ name, classes, sample: typeSample[name] }))
if (principles.length < 5 || !checklist.length || scale.length !== Object.keys(typeSample).length) throw new Error('DESIGN_LANGUAGE.md sections 1, 4 or 15 changed shape; update scripts/guide.mjs')

const use = marked.parse(read('README.md').match(/## Use it\n([^]*?)\n## /)[1]).replace(/<pre>/g, '<pre class="overflow-x-auto rounded-box bg-base-200 p-4 text-sm">').replace(/<table>/g, '<table class="table">')
const fontsFor = (html) => source.type.fonts.filter((f) => f.family !== 'Newsreader' || html.includes('font-serif')).map((f) => `@font-face{font-family:"${f.family}";src:url(data:font/woff2;base64,${readFileSync(root + f.file).toString('base64')}) format("woff2");font-weight:${f.weight};font-style:${f.style};font-display:swap}`).join('\n')

// The guide's own shell is the package's navigation (12.12). Its places are the rules page and the sections of the index, in page order.
const place = ([id, label, concept]) => ({ url: id.includes('.') ? id : `#${id}`, label, glyph: glyphs.icons[concept], current: false })
const primary = [['colour', 'Colour', 'colour'], ['type', 'Type', 'typography'], ['icons', 'Icons', 'glyph'], ['components', 'Components', 'component']].map(place)
const guidance = { label: 'Guidance', entries: [['principles', 'Principles', 'principle'], ['space', 'Space', 'spacing'], ['checklist', 'Checklist', 'checklist'], ['use', 'Use it', 'install'], ['rules.html', 'All rules', 'knowledge']].map(place) }
const shell = (name, data) => safe(env.renderString(examples.get(name).jinja, data))

// On the rules page, the other places are links back to the index.
const shellFor = (rulesPage) => {
  const at = (p) => (rulesPage ? { ...p, url: p.url.startsWith('#') ? `index.html${p.url}` : p.url, current: p.url === 'rules.html' } : p)
  const main = primary.map(at), more = [{ ...guidance, entries: guidance.entries.map(at) }]
  return {
    top: shell('navbar', { home_url: rulesPage ? 'index.html' : '#top', app_name: 'Cronx design' }),
    side: shell('menu', { expanded: true, groups: [{ entries: main }, ...more], foot_items: [] }),
    bottom: shell('dock', { primary: main, more, more_is_current: rulesPage }),
  }
}
const common = { rulesUrl, faVersion: glyphs.fontawesome, version: JSON.parse(read('package.json')).version, fonts: '@@FONTS@@', css: '@@CSS@@' }

const index = env.render('index.njk', {
  ...common, title: 'Cronx design guide', shell: shellFor(false),
  groups: groups.map((g) => ({ ...g, items: g.items.map(component) })),
  hero: { live: safe(render('live-slot')), tiles: safe(render('readings-grid')), rows: safe(render('readings-list')) },
  roles, domain, ramp, principles, checklist, scale,
  spacing: source.spacing.tokens, radius: source.radius.tokens,
  grounds: ['base-100', 'base-200', 'base-300'].map((n) => ({ name: n, ...both(n) })),
  glyphs: Object.entries(glyphs.icons).map(([name, fa]) => ({ name, fa })),
  use: safe(use),
})

// The rules in full. Headings keep GitHub's anchors, so links inside the text work in both places.
const rulesHtml = [...rules.values()].map((r) => marked.parse(r.body)
  .replace(/<(h[23])>/, `<$1 id="${slug(r)}">`)
  .replace(/<pre>/g, '<pre class="overflow-x-auto rounded-box bg-base-200 p-4 text-sm" tabindex="0">')
  .replace(/<table>/g, '<div class="scroll overflow-x-auto" tabindex="0"><table class="table">').replace(/<\/table>/g, '</table></div>')
  .replace(/<a /g, '<a class="text-accent" ').replace(/<hr>/g, '')).join('\n')
const entry = (r) => ({ id: r.id, title: r.title, slug: slug(r) })
const all = [...rules.values()]
const sections = all.filter((r) => !r.id.includes('.')).map((r) => ({ ...entry(r), parts: all.filter((p) => p.id.startsWith(`${r.id}.`)).map(entry) }))
const rulesPage = env.render('rules.njk', { ...common, title: 'Design rules - Cronx design guide', shell: shellFor(true), sections, rules: safe(rulesHtml) })
const pages = { 'index.html': index, 'rules.html': rulesPage }

// Compile the pages' CSS with the package's own theme, as an app would.
const tmp = `${root}node_modules/.guide`
mkdirSync(tmp, { recursive: true })
for (const [name, html] of Object.entries(pages)) writeFileSync(`${tmp}/${name}`, html)
writeFileSync(`${tmp}/in.css`, `@import "tailwindcss" source(none);\n@import "${root}dist/theme.css";\n@source "./*.html";\n${read('guide/guide.css')}`)
execFileSync('npx', ['tailwindcss', '-i', `${tmp}/in.css`, '-o', `${tmp}/out.css`, '--minify'], { cwd: root, stdio: 'pipe' })
// Hosts that only know "light" and "dark" get the matching Spark theme.
const css = readFileSync(`${tmp}/out.css`, 'utf8').replace(/\[data-theme="?(spark-dark|spark)"?\]/g, (m, t) => `:is(${m},[data-theme=${t === 'spark' ? 'light' : 'dark'}])`)
rmSync(tmp, { recursive: true })
// The calendar's library and the countdown helper, so those previews work as they do in an app.
const live = buildSync({ entryPoints: [`${root}guide/live.js`], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none' }).outputFiles[0].text.trim().replaceAll('</script', '<\\/script')
mkdirSync(`${root}docs`, { recursive: true })
for (const [name, html] of Object.entries(pages)) writeFileSync(`${root}docs/${name}`, html.replace('@@FONTS@@', () => fontsFor(html)).replace('@@CSS@@', () => css).replace('@@SCRIPT@@', () => live).replace(/[ \t]+$/gm, ''))
console.log(`guide: ${shown.length} components, ${Object.keys(glyphs.icons).length} glyphs, ${rules.size} rule sections`)
