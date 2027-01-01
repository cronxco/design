// Bundles the MCP server into one file and collects the licences of what went into it.
import { build } from 'esbuild'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const { metafile } = await build({
  entryPoints: ['mcp/server.mjs'], outfile: 'dist/mcp.mjs', bundle: true, metafile: true,
  platform: 'node', format: 'esm', target: 'node20', logLevel: 'warning',
  banner: { js: "import{createRequire}from'node:module';const require=createRequire(import.meta.url);" },
})
const dirs = [...new Set(Object.keys(metafile.inputs).map((f) => f.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//)?.[1]).filter(Boolean))].sort()
const notices = dirs.map((d) => {
  const p = JSON.parse(readFileSync(`${d}/package.json`, 'utf8'))
  const file = readdirSync(d).find((f) => /^licen[cs]e/i.test(f))
  return `${p.name} ${p.version} (${p.license})\n\n${file ? readFileSync(`${d}/${file}`, 'utf8').trim() : `No licence file in the package; its package.json states ${p.license}.`}`
})
writeFileSync('dist/THIRD_PARTY_LICENSES.txt', `dist/mcp.mjs includes these packages.\n\n${notices.join('\n\n' + '-'.repeat(72) + '\n\n')}\n`)
console.log('bundled', dirs.length, 'packages')
