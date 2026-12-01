import type { Context } from '@deepseek-ai/cordis'

interface ProviderRegistry {
  getProvider(name: string): unknown
  list?(): readonly string[]
}

// DSH's built-in providers may finish registering before this plugin loads.
const defaultNames = ['spawn', 'fork', 'dsh-sdk', 'codex', 'claude-code']

/** Resolve currently registered providers on desktop versions with either a list or lookup and lifecycle events. */
export function observeSubagentProviders(ctx: Context): (runtime: ProviderRegistry, preferred?: string) => string[] {
  const observed = new Set<string>()
  ctx.on('subagent/provider-added', provider => { observed.add(provider.name) })
  ctx.on('subagent/provider-removed', name => { observed.delete(name) })
  return (runtime, preferred = '') => {
    const candidates = runtime.list?.() ?? [...observed, ...defaultNames]
    const names = new Set(preferred ? [preferred, ...candidates] : candidates)
    return [...names].filter(name => runtime.getProvider(name) !== undefined)
  }
}
