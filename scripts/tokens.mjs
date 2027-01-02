import { readFileSync } from 'node:fs'
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
export const pkg = JSON.parse(read('package.json'))
export const source = JSON.parse(read('tokens.json'))
export const glyphs = JSON.parse(read('glyphs.json'))
export const web = JSON.parse(read('src/web-theme.json'))
export const modes = ['light', 'dark']
const byName = new Map(source.color.tokens.map((t) => [t.name, t]))

/** Follow {aliases} until a literal value; a missing or circular alias stops the build. */
export function resolve(name, mode, seen = []) {
  if (seen.includes(name)) throw new Error(`Circular alias: ${[...seen, name].join(' > ')}`)
  const token = byName.get(name)
  if (!token) throw new Error(`Unknown token "${name}"${seen.length ? `, used by ${seen.at(-1)}` : ''}`)
  const v = typeof token.value === 'object' ? token.value[mode] : token.value
  const alias = v.match(/^\{(.+)\}$/)?.[1]
  return alias ? resolve(alias, mode, [...seen, name]) : v
}
export const domains = source.color.tokens.map((t) => t.name.match(/^domain-(\w+)-ink$/)?.[1]).filter(Boolean)
/** daisyUI role -> token. base-content is called `slate` in the token file. */
export const roles = ['base-100', 'base-200', 'base-300', 'base-content',
  ...['primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error'].flatMap((r) => [r, `${r}-content`])]
export const roleToken = (r) => (r === 'base-content' ? 'slate' : r)
/** Role colours as text: the fills are too pale to read in light mode. */
export const inks = ['primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error'].map((r) => `${r}-ink`)
const isRamp = (n) => /^cronx-\w+-\d$/.test(n)
export const ramps = source.color.tokens.filter((t) => isRamp(t.name))

/** The class or variable a web page uses for a colour token; null when the web has none. */
export function webUse(n) {
  if (isRamp(n)) return `var(--${n})`
  if (n === 'slate') return 'text-base-content'
  if (n === 'slate-muted') return 'text-base-content/70'
  if (n === 'main-value') return 'text-main-value'
  if (n === 'base-raised') return 'surface-card for a card; bg-base-raised for a menu, modal or bar'
  if (n === 'highlight') return 'text-highlight font-semibold'
  if (n.startsWith('generated-')) return 'surface-generated'
  if (inks.includes(n)) return `text-${n}`
  if (/^domain-\w+-ink$/.test(n)) return `text-${n}`
  if (/^domain-\w+-content$/.test(n)) return `color: var(--${n}), on a solid var(--${n.replace('-content', '')})`
  if (n.endsWith('-wash')) return `style="--card-wash: var(--${n})" on a surface-card`
  if (n.startsWith('domain-')) return `text-${n} on an icon; bg-${n}/12 as a tint`
  if (roles.includes(n)) return n.endsWith('-content') ? `text-${n}` : `bg-${n}`
  return null
}
