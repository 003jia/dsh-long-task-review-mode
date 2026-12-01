/** Build the native Host and the browser face from the same selected DSH SDK. */
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { UserConfig } from 'tsdown'
import { dshSource, sdkRequire } from './scripts/dsh-source.mjs'

const presetPath = resolve(dshSource, 'packages/client/tsdown.client.ts')
const { clientBundle } = await import(pathToFileURL(presetPath).href)
const preset = clientBundle(import.meta.dirname, ['src/index.ts', 'src/plan-guard.ts'], {
  lib: { deps: {
    alwaysBundle: ['zod', /^@modelcontextprotocol\//, 'acorn', 'js-yaml'],
    neverBundle: [/^@deepseek-ai\//],
  } },
})

const zod = sdkRequire.resolve('zod/package.json')
const zodEntry = resolve(dirname(zod), sdkRequire(zod).exports['.'].import)
const shared = new Set(['react', 'react/jsx-runtime', 'react-dom', '@deepseek-ai/cordis', '@deepseek-ai/dsh-client-store'])
const controls = ['Button', 'Switch', 'Menu', 'Modal', 'StateDot', 'SegmentedControl']

export default (input: Parameters<typeof preset>[0]) => preset(input).map((config: UserConfig) => {
  if (!config.name?.endsWith('/client')) return {
    ...config,
    target: 'es2022',
    plugins: [...(config.plugins ?? []), {
      name: 'long-task-sdk-zod',
      resolveId(name: string) { return name === 'zod' ? zodEntry : null },
    }],
  }
  return {
    ...config,
    deps: { neverBundle: (name: string) => shared.has(name), alwaysBundle: (name: string) => !shared.has(name) },
    plugins: [...(config.plugins ?? []).filter(plugin => plugin && 'name' in plugin && plugin.name !== 'dsh-client-bundle-purity'), {
      name: 'standalone-client-imports',
      resolveId(name: string) {
        if (name === '@deepseek-ai/dsh-client-ui-primitives') return '\0long-task-controls'
        if (name === 'zod') return zodEntry
        if (name.startsWith('@deepseek-ai/') && !shared.has(name)) throw new Error('Unsupported browser value import: ' + name)
        return null
      },
      load(id: string) {
        if (id !== '\0long-task-controls') return null
        return controls.map(name => {
          const file = resolve(dshSource, 'packages/client/ui-primitives/src', name + '.tsx')
          return 'export {' + name + '} from ' + JSON.stringify(file) + ';'
        }).join('\n')
      },
    }],
  }
})
