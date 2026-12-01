import { createRequire } from 'node:module'
import { resolve } from 'node:path'

/** Use the same desktop SDK for declaration generation, browser primitives and UI test dependencies. */
export const dshSource = resolve(process.env.DSH_SOURCE || resolve(import.meta.dirname, '../../../dsh-upgrades/upgrade-0.2.2-alpha.2'))
export const sdkRequire = createRequire(resolve(dshSource, 'package.json'))
