#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { version, tokens } from '../dist/tokens.json'
import rules from '../dist/rules.json'
import examples from '../dist/examples.json'

const MAX_RULE_CHARS = 20000
const server = new McpServer({ name: 'cronx-design', version })
const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify({ version, ...data }) }] })
const fail = (message, closest) => ({
  isError: true,
  content: [{ type: 'text', text: JSON.stringify({ version, error: message, closest }) }],
})
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

/** Edit distance, for "did you mean" on a wrong name. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]))
    row = next
  }
  return row[b.length]
}
const closest = (q, names) => [...new Set(names)]
  .map((n) => [n, n.includes(q) || q.includes(n) ? 0 : distance(q, n)])
  .sort((x, y) => x[1] - y[1]).slice(0, 5).map(([n]) => n)

server.registerTool('get_tokens', {
  title: 'Get design tokens',
  description: 'Look up Cronx design tokens: colours, type, spacing, corners, shadows and icons (the glyph group), with their light and dark values and the class to use. Call with no arguments to list the groups.',
  inputSchema: {
    group: z.enum(['color', 'type', 'spacing', 'radius', 'shadow', 'glyph']).optional(),
    name: z.string().optional().describe('Exact name or prefix, such as domain-money or cronx-spark'),
    platform: z.enum(['web', 'ios']).default('web'),
  },
  annotations,
}, ({ group, name, platform }) => {
  const pool = group ? tokens.filter((t) => t.group === group) : tokens
  if (!group && !name) return ok({ groups: Object.fromEntries([...new Set(tokens.map((t) => t.group))].map((g) => [g, tokens.filter((t) => t.group === g).length])) })
  const hits = name ? pool.filter((t) => t.name === name || t.name.startsWith(name)) : pool
  if (!hits.length) return fail(`No token named "${name}"${group ? ` in ${group}` : ''}.`, closest(name, pool.map((t) => t.name)))
  const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase())
  const ios = (t) => ({
    color: `${/^cronx-/.test(t.name) ? 'CronxPalette' : 'CronxColor'}.${camel(t.name.replace(/^cronx-/, ''))}`,
    spacing: `CronxSpacing.${t.name.replace('space-', '')}`,
    radius: `CronxRadius.${t.name.replace('radius-', '')}`,
    shadow: `.cronxShadow(.${t.name})`,
    glyph: `CronxGlyph.${t.name}`,
  })[t.group] ?? null
  return ok({ tokens: hits.map(({ web, ...t }) => ({ ...t, use: platform === 'ios' ? ios(t) : web })) })
})

server.registerTool('get_rules', {
  title: 'Get design rules',
  description: 'Read the Cronx design rules by section number, or search them. Read the relevant sections before building or changing any UI. Call with no arguments for the list of sections.',
  inputSchema: {
    section: z.string().optional().describe('A section number, such as 3.2'),
    query: z.string().optional().describe('Words to search for, such as "empty state"'),
  },
  annotations,
}, ({ section, query }) => {
  const index = rules.map(({ id, title }) => ({ id, title }))
  if (section) {
    const s = rules.find((r) => r.id === section.replace(/^§/, '').replace(/\.$/, ''))
    if (!s) return fail(`No section "${section}".`, closest(section, rules.map((r) => r.id)))
    return ok({ sections: [s], subsections: index.filter((i) => i.id.startsWith(`${s.id}.`)) })
  }
  if (query) {
    const words = query.toLowerCase().match(/[\w-]+/g) ?? []
    const ranked = rules.map((r) => {
      const [t, b] = [r.title.toLowerCase(), r.body.toLowerCase()]
      const found = words.filter((w) => b.includes(w))
      return { r, score: found.length * 10 + words.filter((w) => t.includes(w)).length * 15 + Math.min(9, found.reduce((n, w) => n + b.split(w).length - 1, 0)) }
    }).filter((x) => x.score >= 10).sort((a, b) => b.score - a.score).slice(0, 5).map((x) => x.r)
    if (!ranked.length) return fail(`Nothing matches "${query}".`, index.filter((i) => !i.id.includes('.')).map((i) => `${i.id} ${i.title}`))
    let used = 0
    const sections = [], alsoMatches = []
    for (const r of ranked) {
      if (sections.length && used + r.body.length > MAX_RULE_CHARS) alsoMatches.push({ id: r.id, title: r.title })
      else { sections.push(r); used += r.body.length }
    }
    return ok({ sections, alsoMatches })
  }
  return ok({ sections: index })
})

server.registerTool('get_example', {
  title: 'Get example markup',
  description: 'Get correct daisyUI markup for a Cronx UI pattern, in Blade or Jinja, with the rule sections it follows. Call with no arguments to list the patterns.',
  inputSchema: {
    pattern: z.string().optional().describe('Such as card, badge or reference-card'),
    stack: z.enum(['blade', 'jinja']).default('blade'),
  },
  annotations,
}, ({ pattern, stack }) => {
  if (!pattern) return ok({ patterns: examples.map(({ name, summary }) => ({ name, summary })), stacks: ['blade', 'jinja'] })
  const e = examples.find((x) => x.name === pattern)
  if (!e) return fail(`No pattern named "${pattern}".`, closest(pattern, examples.map((x) => x.name)))
  return ok({ name: e.name, summary: e.summary, rules: e.rules, notes: e.notes, stack, markup: e[stack] })
})

await server.connect(new StdioServerTransport())
