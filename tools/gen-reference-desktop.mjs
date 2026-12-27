#!/usr/bin/env node
// Regenerate reference/en.desktop.json from a Hermes Agent checkout's Desktop
// English catalog (apps/desktop/src/i18n/en.ts + redesign-copy-keys.ts).
//
// Usage:
//   node tools/gen-reference-desktop.mjs [--repo PATH] [--out PATH]
//
// --repo   Hermes Agent checkout (default: $HERMES_REPO, else
//          ~/Dokumentuak/Hermes-Agent-Itzulpenak/hermes-agent, else
//          ~/.hermes/hermes-agent)
// --out    default: ../reference/en.desktop.json beside this script
//
// Needs that checkout's node_modules (esbuild). A UI-icon package missing from
// a stale node_modules (pixelarticons) is stubbed: the reference only needs the
// catalog's strings.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

function arg(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? process.argv[i + 1] : undefined
}

function defaultRepo() {
  const candidates = [
    process.env.HERMES_REPO,
    join(homedir(), 'Dokumentuak/Hermes-Agent-Itzulpenak/hermes-agent'),
    join(homedir(), '.hermes/hermes-agent')
  ].filter(Boolean)
  for (const candidate of candidates) {
    if (existsSync(join(candidate, 'apps/desktop/src/i18n/en.ts'))) return candidate
  }
  return candidates[0]
}

const source = resolve(arg('--repo') ?? defaultRepo())
const out = resolve(arg('--out') ?? join(here, '..', 'reference/en.desktop.json'))
const structuredOut = resolve(arg('--structured-out') ?? join(dirname(out), 'en.desktop.structured.json'))
const app = join(source, 'apps/desktop')
if (!existsSync(join(app, 'src/i18n/en.ts'))) {
  console.error(`No apps/desktop/src/i18n/en.ts under ${source} — pass --repo PATH`)
  process.exit(1)
}

const esbuildCandidates = [join(source, 'node_modules/esbuild/lib/main.js'), join(app, 'node_modules/esbuild/lib/main.js')]
const esbuildMain = esbuildCandidates.find((p) => existsSync(p))
if (!esbuildMain) {
  console.error(`esbuild not found under ${source}/node_modules — run pnpm install in the checkout first`)
  process.exit(1)
}
const { build } = await import(pathToFileURL(esbuildMain).href)

const shared = join(source, 'apps/shared')
const { exports: sharedExports } = JSON.parse(readFileSync(join(shared, 'package.json'), 'utf8'))
const alias = {
  ...Object.fromEntries(
    Object.entries(sharedExports)
      .filter(([subpath]) => subpath !== '.')
      .map(([subpath, file]) => [`@hermes/shared/${subpath.slice(2)}`, join(shared, file)])
  ),
  '@hermes/shared/translucency': join(shared, 'src/translucency.ts'),
  '@hermes/shared': join(shared, 'src/index.ts'),
  '@': join(app, 'src')
}

const stubIcons = {
  name: 'stub-missing-ui-icons',
  setup(b) {
    b.onResolve({ filter: /^pixelarticons(\/|$)/ }, (args) => ({ path: args.path, namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (args) => {
      const name = args.path.split('/').pop().replace(/\.js$/, '').replace(/[^A-Za-z0-9_$]/g, '_')
      return { contents: `export const ${name} = 0; export default 0;`, loader: 'js' }
    })
  }
}

const outdir = join(app, 'build/i18n-reference')
mkdirSync(outdir, { recursive: true })

async function load(entry) {
  const file = join(outdir, `${entry.replace(/\.ts$/, '')}-${process.pid}.mjs`)
  await build({
    entryPoints: [join(app, 'src/i18n', entry)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    jsx: 'automatic',
    alias,
    loader: { '.css': 'empty', '.svg': 'empty', '.png': 'empty', '.woff2': 'empty' },
    logLevel: 'silent',
    plugins: [stubIcons],
    outfile: file
  })
  try {
    return await import(pathToFileURL(file).href)
  } finally {
    rmSync(file, { force: true })
  }
}

const mod = await load('en.ts')
const redesign = await load('redesign-copy-keys.ts')
const tree = { ...mod.en, redesign: redesign.redesignCopyEnglish() }

const messages = {}
const structured = {}
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)

// Keep value kinds instead of flattening arrays/functions into ambiguous text.
// String-returning functions remain ordinary positional-text overrides; arrays,
// array-returning functions, objects and other non-text leaves go to the
// structured reference consumed by the Desktop plugin generator.
function describe(value) {
  if (typeof value === 'string') return { kind: 'string', value }
  if (typeof value === 'function') {
    const parameters = Array.from({ length: value.length }, (_, index) => `{${index}}`)
    try {
      return { kind: 'function', parameters, result: describe(value(...parameters)) }
    } catch (error) {
      return { kind: 'function', parameters, error: String(error) }
    }
  }
  if (Array.isArray(value)) return { kind: 'array', items: value.map(describe) }
  if (isRecord(value)) {
    return {
      kind: 'object',
      entries: Object.fromEntries(Object.entries(value).map(([key, child]) => [key, describe(child)]))
    }
  }
  return { kind: typeof value, value: String(value) }
}

function flatten(node, prefix) {
  if (isRecord(node)) {
    for (const [key, value] of Object.entries(node)) flatten(value, prefix ? `${prefix}.${key}` : key)
    return
  }
  if (typeof node === 'string') {
    messages[prefix] = node
    return
  }
  if (typeof node === 'function') {
    const description = describe(node)
    if (description.result?.kind === 'string') {
      messages[prefix] = description.result.value
    } else {
      structured[prefix] = description
    }
    return
  }
  structured[prefix] = describe(node)
}
flatten(tree, '')
const sorted = Object.fromEntries(Object.keys(messages).sort().map((key) => [key, messages[key]]))
const sortedStructured = Object.fromEntries(Object.keys(structured).sort().map((key) => [key, structured[key]]))
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(sorted, null, 2) + '\n')
mkdirSync(dirname(structuredOut), { recursive: true })
writeFileSync(structuredOut, JSON.stringify(sortedStructured, null, 2) + '\n')
console.log(`wrote ${out} (${Object.keys(sorted).length} text keys) and ${structuredOut} (${Object.keys(sortedStructured).length} structured keys) from ${source}`)
