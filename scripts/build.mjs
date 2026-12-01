/** Rebuild the Host and browser bundles against one installed DSH source tree. */
import { spawnSync } from 'node:child_process'
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { dshSource, sdkRequire } from './dsh-source.mjs'

const root = resolve(import.meta.dirname, '..')
const ts = sdkRequire('typescript')
const config = JSON.parse(readFileSync(resolve(root, 'tsconfig.json'), 'utf8'))
const typeRoot = join(dshSource, 'node_modules/@types')
const paths = {
  react: [join(typeRoot, 'react/index.d.ts')],
  'react/*': [join(typeRoot, 'react/*.d.ts')],
}
const zodPackage = sdkRequire.resolve('zod/package.json')
paths.zod = [resolve(dirname(zodPackage), sdkRequire(zodPackage).types)]

// An external workspace lacks the SDK's pnpm links. Map its published declaration
// exports so Cordis module augmentations and other shared types use one identity.
const manifests = globSync('{packages/*/*,vendor/*,apps/*}/package.json', { cwd: dshSource })
for (const file of manifests) {
  const directory = resolve(dshSource, dirname(file))
  const entry = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'))
  if (!entry.name?.startsWith('@deepseek-ai/') || !entry.types) continue
  const types = resolve(directory, entry.types)
  if (!existsSync(types)) continue
  paths[entry.name] = [types]
  paths[entry.name + '/*'] = [join(dirname(types), '*.d.ts'), join(dirname(types), '*/index.d.ts')]
  for (const [subpath, target] of Object.entries(entry.exports ?? {})) {
    if (subpath.startsWith('./') && !subpath.includes('*') && typeof target?.types === 'string') {
      paths[entry.name + subpath.slice(1)] = [resolve(directory, target.types)]
    }
  }
}
Object.assign(config.compilerOptions, { paths, typeRoots: [typeRoot] })
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root)
// New desktop clients moved useSessionStatus to a separately installed plugin.
// Include its type augmentation when provided by the selected SDK.
const statusTypes = paths['@deepseek-ai/dsh-client-ui-session-status/client'] ?? []
const program = ts.createProgram([...parsed.fileNames, ...statusTypes], parsed.options)
const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)]
if (!diagnostics.length) diagnostics.push(...program.emit().diagnostics)
if (diagnostics.length) {
  process.stderr.write(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
    getCurrentDirectory: () => root,
    getCanonicalFileName: name => name,
    getNewLine: () => '\n',
  }))
  process.exit(1)
}

const bundler = sdkRequire.resolve('tsdown/package.json')
const executable = resolve(dirname(bundler), sdkRequire(bundler).bin.tsdown)
const result = spawnSync(process.execPath, [executable], { cwd: root, stdio: 'inherit' })
if (result.status !== 0) process.exit(result.status ?? 1)

// Node 24 does not parse standard decorators. Lower the published Host artifact.
const host = join(root, 'lib/index.js')
const lowered = ts.transpileModule(readFileSync(host, 'utf8'), { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, experimentalDecorators: false,
} })
writeFileSync(host, lowered.outputText)
// CSS virtual-module region comments can contain absolute developer-machine paths.
for (const name of ['index.js', 'client.js']) {
  const path = join(root, 'lib', name)
  writeFileSync(path, readFileSync(path, 'utf8').replace(/^(\s*\/\/#region )[^\n]*\/Users\/[^\n]*$/gm, '$1bundled module'))
}
