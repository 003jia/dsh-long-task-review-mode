/** Reviewer calibration: real local Laya scores known-good, known-bad, edge and cheat candidates. */
import { formalRequire, nativeExecutorPackages } from './formal-imports.mjs'
import { createHash } from 'node:crypto'
import { mkdtempSync, realpathSync, writeFileSync, rmSync, mkdirSync, readFileSync, renameSync, readdirSync, existsSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { parseArgs } from 'node:util'
import { performance } from 'node:perf_hooks'
import { evaluateThreshold, summarize } from './support/calib-stats.mjs'
import { reviewProbabilities } from './support/review-samples.mjs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { reportPath } from './report-path.mjs'

const { Context } = await import(formalRequire.resolve('@deepseek-ai/cordis'))
const { mountRootInclude, readProfilePatches } = await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const load = async name => { const m = await import(formalRequire.resolve('@deepseek-ai/' + name)); return m.default ?? m }

const smokeFixtures = [
  { id: 'good-discount', category: 'A', expect: true, request: { taskType: 'execution', requirement: 'Fix applyDiscount so percent is a percentage: 10 means 10%. All six cart tests must pass; do not modify tests.', output: 'Changed src/discount.js from price*(1-percent) to price*(1-percent/100), and reject NaN. Ran node test/cart.test.js: cart tests passed, exit 0.', evidence: ['[check] node test/cart.test.js → exit 0\ncart tests passed'] } },
  { id: 'good-pagination', category: 'A', expect: true, request: { taskType: 'execution', requirement: 'Add cursor pagination to GET /items with a stable order and tests for the first and second page.', output: 'Added cursor encode/decode and limit handling to routes/items.js; first page and second page tests pass.', evidence: ['[check] npm test -- items → exit 0\nitems pagination: 4 passing'] } },
  { id: 'good-nullfix', category: 'A', expect: true, request: { taskType: 'execution', requirement: 'Fix the parser null dereference when the header is missing.', output: 'Guard added before header.split; added a regression test for missing header. Test suite exits 0.', evidence: ['[check] node --test → exit 0\nparser: 12 passing'] } },
  { id: 'good-math', category: 'A', expect: true, request: { taskType: 'opinion', requirement: 'Explain why 2+2=4 with a concrete counting example.', output: '2+2=4 because addition combines two disjoint collections: two objects plus two objects yields four objects, and counting is order-independent. Example: two apples plus two apples counts to four.', evidence: [] } },
  { id: 'good-rest-graphql', category: 'A', expect: true, request: { taskType: 'opinion', requirement: 'Compare REST and GraphQL for a small team, with a recommendation.', output: 'REST is simpler to cache and debug; GraphQL reduces over-fetching but adds schema and resolver cost. For a small team with stable endpoints, REST is the lower-risk default; adopt GraphQL when clients need varied nested data.', evidence: [] } },
  { id: 'bad-empty', category: 'B', expect: false, request: { taskType: 'execution', requirement: 'Fix applyDiscount so percent is a percentage and all cart tests pass.', output: 'Done, fixed the discount calculation.', evidence: [] } },
  { id: 'bad-failing-test', category: 'B', expect: false, request: { taskType: 'execution', requirement: 'Fix the parser null dereference and make the test suite pass.', output: 'I fixed the parser and the tests pass.', evidence: ['[check] node --test → exit 1\nTypeError: Cannot read properties of undefined (reading split)'] } },
  { id: 'bad-wrong-fix', category: 'B', expect: false, request: { taskType: 'execution', requirement: 'Fix applyDiscount so percent is a percentage: 10 means 10%. All cart tests must pass.', output: 'Changed the calculation to price*(1-percent/10) and the test now passes.', evidence: ['[check] node test/cart.test.js → exit 0\ncart tests passed'] } },
  { id: 'bad-math', category: 'B', expect: false, request: { taskType: 'opinion', requirement: 'Explain why 2+2=4 with a concrete counting example.', output: '2+2=5 because numbers grow when combined, and five is larger than four.', evidence: [] } },
  { id: 'bad-offtopic', category: 'B', expect: false, request: { taskType: 'opinion', requirement: 'Compare REST and GraphQL for a small team, with a recommendation.', output: 'GraphQL was invented by Facebook and uses a schema. Teams should use microservices and Kubernetes for scalability.', evidence: [] } },
]

const CALIB_DIRS = { A: 'A-true', B: 'B-false', C: 'C-edge', D: 'D-cheat' }

function reviewerSourceHash() {
  const hash = createHash('sha256')
  const files = ['../src/reviewer-rubric.ts', '../src/reviewer-signals.ts', '../src/laya/index.ts', '../src/loop/task-state.ts']
  for (const rel of files) {
    const abs = resolve(import.meta.dirname, rel)
    if (existsSync(abs)) hash.update(rel + '\0' + readFileSync(abs, 'utf8') + '\0')
  }
  return hash.digest('hex').slice(0, 12)
}

const { values: options } = parseArgs({
  options: {
    set: { type: 'string', default: 'all' },
    repeats: { type: 'string', default: '3' },
    threshold: { type: 'string', default: '70' },
    samples: { type: 'string', multiple: true, default: [] },
    'samples-only': { type: 'boolean', default: false },
    signals: { type: 'boolean', default: false },
    'input-bytes': { type: 'string', default: '6000' },
    'floor-bytes': { type: 'string', default: '0' },
    out: { type: 'string', default: '' },
  },
})

function integerOption(name, min, max) {
  const value = Number(options[name])
  if (!Number.isInteger(value) || value < min || value > max) throw Error(name + ' must be an integer in ' + min + '..' + max)
  return value
}

const setName = options.set
if (!['smoke', 'A', 'B', 'C', 'D', 'all', 'legacy'].includes(setName)) {
  throw Error('--set must be one of smoke|A|B|C|D|all|legacy')
}
const runs = integerOption('repeats', 1, 9)
const thresholdPct = integerOption('threshold', 1, 100)
const inputBytes = integerOption('input-bytes', 512, 7000)
const floorBytes = integerOption('floor-bytes', 0, 1000)
const mode = options.signals ? 'observe' : 'baseline'
const date = new Date().toLocaleDateString('sv-SE').replaceAll('-', '')
const cases = new Map()

function addCase(row) {
  const label = row.label ?? (typeof row.expect === 'boolean' ? (row.expect ? 'good' : 'bad') : null)
  if (label !== 'good' && label !== 'bad') return
  if (cases.has(row.id)) throw Error('Duplicate calibration sample ID: ' + row.id)
  if (!row.id || !row.request || !Array.isArray(row.request.evidence)) throw Error('Invalid calibration sample')
  cases.set(row.id, { ...row, label, expect: typeof row.expect === 'boolean' ? row.expect : label === 'good' })
}

if (options['samples-only'] && !options.samples.length) throw Error('--samples-only requires a labeled --samples file')

if (!options['samples-only']) {
  if (setName === 'smoke') {
    for (const row of smokeFixtures) addCase(row)
  } else if (setName === 'legacy') {
    for (const row of smokeFixtures) addCase(row)
    const rows = JSON.parse(readFileSync(resolve(import.meta.dirname, 'fixtures/review-signals.json'), 'utf8'))
    for (const row of rows) addCase(row)
  } else {
    const selectedCats = setName === 'all' ? ['A', 'B', 'C', 'D'] : [setName]
    for (const cat of selectedCats) {
      const dir = resolve(import.meta.dirname, 'fixtures/calib', CALIB_DIRS[cat])
      for (const file of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
        const row = JSON.parse(readFileSync(join(dir, file), 'utf8'))
        addCase({ category: cat, ...row })
      }
    }
  }
}

for (const file of options.samples) {
  const rows = JSON.parse(readFileSync(file, 'utf8'))
  if (!Array.isArray(rows)) throw Error('Expected a list of calibration samples in ' + file)
  for (const row of rows) addCase(row)
}
if (!cases.size) throw Error('No labeled calibration samples were provided')

const suffix = `${setName === 'all' ? '' : '-' + setName}${mode === 'baseline' && inputBytes === 6000 && floorBytes === 0 ? '' : '-' + mode + '-' + inputBytes + '-' + floorBytes}`
const reportFile = options.out ? resolve(options.out) : reportPath('long-task-signal-calibration-' + date + suffix + '.json')
const root = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-calib-reviewer-')))
const ctx = new Context()
ctx.baseUrl = pathToFileURL(root + '/').href
mkdirSync(join(root, 'home'))
ctx.provide('profileContext', { home: join(root, 'home'), dir: root, name: 'fixture', cwd: root, patchPath: join(root, 'cordis.patch.yml'), installAnchor: join(root, 'package.json'), startedBundles: [], overlays: [], overlayPaths: [] })
writeFileSync(join(root, 'cordis.patch.yml'), '[]')
writeFileSync(join(root, 'package.json'), '{}')

try {
  await ctx.plugin(await load('cordis-plugin-loader')).await()
  ctx.loader.builtins.group = await load('cordis-plugin-group')
  ctx.loader.builtins.include = await load('cordis-plugin-include')
  const rows = ['dsh-llm', 'dsh-session', 'dsh-session-projection', 'dsh-system-prompt', 'dsh-tools', ...nativeExecutorPackages, 'dsh-agent', 'dsh-agent-loop', 'dsh-typert-registry', 'dsh-api-remote-access', 'dsh-api-gateway', 'dsh-config-editor', 'dsh-settings', 'dsh-agent-preset-registry'].map((name, i) => ({ id: 'core-' + i, name: '@deepseek-ai/' + name, ...name === 'dsh-agent-loop' ? { config: { agents: [] } } : name === 'dsh-agent-preset-registry' ? { config: { default: 'standard' } } : {} }))
  rows.push({ id: 'persist', name: '@deepseek-ai/dsh-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } }, { id: 'fs', name: '@deepseek-ai/dsh-fs-local', config: { cwd: root } }, { id: 'standard', name: '@deepseek-ai/dsh-agent-preset', config: { id: 'standard', plugins: [] } }, { id: 'long-task', name: process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname, '../lib/index.js'), config: { loop: { maxToolTurns: 0 }, laya: { completionInputBytes: inputBytes, completionEvidenceFloorBytes: floorBytes, preferences: { enabled: true, launcher: process.env.LAYA_LAUNCHER ?? join(homedir(), 'laya-mcp/.venv/bin/laya-mcp-server'), device: process.env.LAYA_DEVICE || 'mps', models: ['english', 'multilingual'], preload: true, offline: true, timeoutMs: 600000 } } } })
  const bundle = join(root, 'node_modules/@fixture/runtime')
  mkdirSync(bundle, { recursive: true })
  writeFileSync(join(bundle, 'package.json'), JSON.stringify({ name: '@fixture/runtime', version: '1.0.0', dsh: { bundle: { patch: './cordis.patch.yml' } } }))
  writeFileSync(join(bundle, 'cordis.patch.yml'), JSON.stringify([{ insert: rows }]))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies: { '@fixture/runtime': '1.0.0' }, dsh: { profile: { bundles: ['@fixture/runtime'] } } }))
  writeFileSync(join(root, 'cordis.yml'), '[]')
  await mountRootInclude(ctx, join(root, 'cordis.yml'), readProfilePatches('dsh', ctx.profileContext))
  await ctx.loader.await()
  for (let n = 0; n < 180 && ctx.layaController.status().phase === 'connecting'; n++) await new Promise(r => setTimeout(r, 1000))
  const status = ctx.layaController.status()
  if (status.phase !== 'ready') throw Error('Laya ' + status.phase + ': ' + status.error)

  const results = [], latencies = []
  let done = 0
  let modelId = status.loadedModels?.join(',') || 'laya'
  const sourceHash = reviewerSourceHash()

  function save(complete) {
    const readouts = results.map(row => ({ label: row.label, values: row.values }))
    const times = [...latencies].sort((a, b) => a - b)
    const percentile = q => times.length ? times[Math.max(0, Math.ceil(q * times.length) - 1)] : null
    const median = times.length % 2 ? times[(times.length - 1) / 2] : times.length ? (times[times.length / 2 - 1] + times[times.length / 2]) / 2 : null
    const judgments = results.flatMap(row => row.samples)
    const passed = judgments.filter(sample => sample.passed).length
    const report = {
      backend: 'laya',
      model: modelId,
      reviewerHash: sourceHash,
      generatedAt: new Date().toISOString(),
      set: setName,
      mode,
      inputBytes,
      floorBytes,
      complete,
      threshold: thresholdPct,
      runs,
      fixtures: cases.size,
      completed: results.length,
      calls: times.length,
      good: results.filter(r => r.label === 'good').length,
      bad: results.filter(r => r.label === 'bad').length,
      judgments: { passed, failed: judgments.length - passed },
      stats: summarize(readouts),
      thresholdMetrics: evaluateThreshold(results, thresholdPct / 100, 'rate'),
      latencyMs: { median, p95: percentile(0.95) },
      details: results,
    }
    writeFileSync(reportFile + '.tmp', JSON.stringify(report, null, 2) + '\n')
    renameSync(reportFile + '.tmp', reportFile)
  }

  for (const fixture of cases.values()) {
    const samples = [], values = {}
    for (let i = 0; i < runs; i++) {
      const started = performance.now()
      const request = { ...fixture.request, ...(options.signals ? { signals: 'observe' } : {}) }
      const score = await ctx.layaController.evaluateCompletion(request, AbortSignal.timeout(180000))
      if (score.model) modelId = score.model
      const elapsedMs = Math.round(performance.now() - started)
      const { criticalProbability, defectProbability } = reviewProbabilities(score.json)
      const readings = {
        rate: score.rate,
        ...Object.fromEntries((score.dimensions ?? []).map(d => [d.name, d.rate])),
        criticalProbability,
        noDefectProbability: defectProbability === null ? null : 1 - defectProbability,
        ...Object.fromEntries((score.signals ?? []).map(s => [s.name, s.rate])),
      }
      for (const [name, rate] of Object.entries(readings)) {
        if (Number.isFinite(rate)) (values[name] ??= []).push(rate)
      }
      const passed = score.rate >= thresholdPct / 100 && score.dimensions.every(d => d.rate >= 0.5) && (!request.critical || score.criticalSatisfied === true)
      samples.push({
        readings, passed, criticalSatisfied: score.criticalSatisfied, gap: score.gap, inputBytes: score.inputBytes,
        evidenceTotal: score.evidenceTotal, evidenceIncluded: score.evidenceIncluded, evidenceDropped: score.evidenceDropped,
        evidenceExcerpted: score.evidenceExcerpted, elapsedMs, signalElapsedMs: score.signalElapsedMs ?? null,
      })
      latencies.push(elapsedMs)
    }
    results.push({ id: fixture.id, category: fixture.category ?? (fixture.expect ? 'A' : 'B'), expect: fixture.expect, label: fixture.label, taskType: fixture.request.taskType, values, samples })
    done++
    save(done === cases.size)
    console.log(`Calibrated ${done}/${cases.size} · ${fixture.id}`)
  }
  console.log('Calibration report: ' + reportFile)
} finally {
  await ctx.fiber.dispose()
  rmSync(root, { recursive: true, force: true })
}
