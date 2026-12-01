import assert from 'node:assert/strict'
import test from 'node:test'
import { startPlanSubagent } from '../src/loop/plan-subagent.ts'
import { observeSubagentProviders } from '../src/subagent-providers.ts'

function providerFixture(initial, listable = false) {
  const providers = new Map(initial.map(name => [name, { name }]))
  const handlers = new Map()
  const ctx = { on: (event, callback) => handlers.set(event, callback) }
  const runtime = { getProvider: name => providers.get(name) }
  if (listable) runtime.list = () => [...providers.keys()]
  return {
    names: observeSubagentProviders(ctx), runtime,
    add(name) {
      const provider = { name }
      providers.set(name, provider)
      handlers.get('subagent/provider-added')(provider)
    },
    remove(name) {
      providers.delete(name)
      handlers.get('subagent/provider-removed')(name)
    },
  }
}

test('legacy enumeration keeps configured provider names and host ordering', () => {
  const f = providerFixture(['installed-custom', 'spawn'], true)
  assert.deepEqual(f.names(f.runtime), ['installed-custom', 'spawn'])
})

test('lookup-only hosts find existing default and configured names and follow later registrations', () => {
  const f = providerFixture(['installed-custom', 'spawn'])
  assert.deepEqual(f.names(f.runtime), ['spawn'])
  assert.deepEqual(f.names(f.runtime, 'installed-custom'), ['installed-custom', 'spawn'])
  assert.deepEqual(f.names(f.runtime, 'not-installed'), ['spawn'])
  f.add('hot-added')
  assert.deepEqual(new Set(f.names(f.runtime)), new Set(['spawn', 'hot-added']))
  f.remove('hot-added')
  f.remove('spawn')
  assert.deepEqual(f.names(f.runtime), [])
})

for (const form of ['direct', 'nested', 'flat']) {
  test('starts one ' + form + ' child with the parent, cancellation, preset, and prompt', async () => {
    const signal = new AbortController().signal
    const request = { prompt: [{ type: 'text', text: 'inspect' }], parent: {}, maxDepth: 1, agentPreset: 'readonly', signal }
    const run = { result: Promise.resolve({}), async dispose() {} }
    let calls = 0
    const runtime = form === 'direct' ? {
      async start(provider, input) {
        calls++
        assert.equal(provider, 'spawn')
        assert.equal(input, request)
        return run
      },
    } : {
      async startActivation(input) {
        calls++
        assert.equal(input.provider, 'spawn')
        assert.equal(input.delivery, 'caller')
        assert.equal(input.label, 'plan-agent')
        assert.equal(input.signal, signal)
        const task = form === 'nested' ? input.request : input
        for (const key of ['prompt', 'parent', 'maxDepth', 'agentPreset']) assert.equal(task[key], request[key])
        return run
      },
    }
    assert.equal(await startPlanSubagent(runtime, 'spawn', request), run)
    assert.equal(calls, 1)
  })
}
