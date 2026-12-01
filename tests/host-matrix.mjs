/** Run the real-Loader preset regression against every local DSH desktop runtime.
 * Usage: node tests/host-matrix.mjs [--app "/path/DeepSeek Harness.app"]...
 * DSH_MATRIX_APPS overrides discovery (colon-separated app paths).
 * DSH_LONG_TASK_TEST_HOST points the Loader at another long-task build, to prove a break is caught.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const FORMAL = '/Applications/DeepSeek Harness.app'
const BIN = 'Contents/MacOS/DeepSeek Harness'
const args = process.argv.slice(2)
const explicit = args.flatMap((arg, index) => arg === '--app' ? [args[index + 1]] : [])

function discovered() {
  if (process.env.DSH_MATRIX_APPS) return process.env.DSH_MATRIX_APPS.split(':').filter(Boolean)
  if (explicit.length) return explicit
  const builds = globSync('../../dsh-upgrades/upgrade-*/apps/desktop/.desktop-build/targets/mac-*/unsigned-artifacts/mac-*/DeepSeek Harness.app', { cwd: root })
  const backups = globSync('../../.desktop-sync-backups/source-installs/installation-*/previous.app', { cwd: root })
  const installers = resolve(homedir(), '.dsh/updates/desktop-installers')
  const cached = existsSync(installers) ? globSync('*/{installation-*/previous.app,unpacked/DeepSeek Harness.app}', { cwd: installers }) : []
  return [FORMAL, ...builds.map(app => resolve(root, app)), ...backups.map(app => resolve(root, app)),
    ...cached.map(app => resolve(installers, app))]
}

function version(app) {
  const result = spawnSync('plutil', ['-extract', 'CFBundleShortVersionString', 'raw', '-o', '-', join(app, 'Contents/Info.plist')], { encoding: 'utf8' })
  return result.status === 0 ? result.stdout.trim() : ''
}

const apps = [...new Set(discovered())]
if (!apps.length) throw new Error('No DSH desktop runtime found; pass --app or set DSH_MATRIX_APPS')
// Declared support comes from this package's own DSH peer ranges; other runtimes are informational.
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const declared = new Set(Object.entries(manifest.peerDependencies ?? {})
  .filter(([name]) => name.startsWith('@deepseek-ai/dsh-'))
  .flatMap(([, range]) => range.split(/\s*\|\|\s*/)).filter(v => /^\d+\.\d+\.\d+/.test(v)))
console.log(`long-task build: ${process.env.DSH_LONG_TASK_TEST_HOST ?? join(root, 'lib/index.js')}`)
console.log(`declared DSH versions: ${[...declared].join(', ')}`)
let passed = 0, failed = 0, unreadable = 0, skipped = 0, informational = 0
const covered = new Set()
for (const app of apps) {
  if (!existsSync(join(app, BIN)) || !existsSync(join(app, 'Contents/Resources/app.asar'))) {
    skipped++
    console.log(`SKIP  ${app}\n      no packaged runtime here yet`)
    continue
  }
  const release = version(app)
  if (!release) {
    unreadable++
    console.log(`FAIL  ${app}\n      cannot read CFBundleShortVersionString from Contents/Info.plist`)
    continue
  }
  const supported = declared.has(release)
  const label = `${release}${supported ? '' : ' (outside declared peer range)'}  ${app}`
  const started = Date.now()
  const result = spawnSync(join(app, BIN), [join(root, 'tests/native-preset.mjs')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_TEST_APP: app },
    encoding: 'utf8', timeout: 120_000, maxBuffer: 16 * 1024 * 1024,
  })
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
  if (!supported) {
    informational++
    console.log(`${result.status === 0 ? 'PASS' : 'WARN'}  ${label}  (${seconds}s)`)
    continue
  }
  covered.add(release)
  if (result.status === 0) { passed++; console.log(`PASS  ${label}  (${seconds}s)`); continue }
  failed++
  console.log(`FAIL  ${label}  (exit ${result.status}${result.error ? `, ${result.error.message}` : ''})`)
  console.log(output.trim().split('\n').slice(-32).map(line => '      ' + line).join('\n'))
}
const missing = [...declared].filter(release => !covered.has(release))
console.log(`\n${passed}/${passed + failed} declared runtime runs passed; ${covered.size}/${declared.size} declared versions exercised.`)
console.log(`${failed} failed, ${unreadable} unversioned, ${informational} outside declared range, ${skipped} unavailable.`)
if (missing.length) console.log('Declared versions not exercised: ' + missing.join(', '))
process.exitCode = failed || unreadable || !covered.size ? 1 : 0
