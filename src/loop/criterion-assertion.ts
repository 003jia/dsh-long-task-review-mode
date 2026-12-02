import {parse, type AnyNode, type Node, type Pattern} from 'acorn'
import {dirname, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'

function* nodes(root: Node): Generator<AnyNode> {
  const pending = [root]
  while (pending.length) {
    const current = pending.pop()!
    yield current as AnyNode
    for (const field of Object.values(current)) {
      for (const child of Array.isArray(field) ? field : [field]) {
        if (child && typeof child === 'object' && typeof child.type === 'string') pending.push(child)
      }
    }
  }
}

const comparisons = new Set(['equal','strictEqual','deepEqual','deepStrictEqual','notEqual','notStrictEqual','ok'])
function namesIn(pattern: Pattern): string[] {
  return [...nodes(pattern)].filter(node => node.type === 'Identifier').map(node => node.name)
}

/** Require a failing Node assertion in the pinned test, with its actual argument calling a declared artifact. */
export function directProductAssertion(source: string, cwd: string, file: string, paths: readonly string[], tap: string): boolean {
  const heading = /^[ \t]*not ok \d+[^\n]*\n/m.exec(tap)
  if (!heading) return false
  const following = tap.slice(heading.index + heading[0].length)
  const next = /^[ \t]*(?:\.\.\.[ \t]*$|(?:not )?ok \d+ )/m.exec(following)
  const failure = following.slice(0, next?.index ?? following.length)
  if (!failure || !/^\s*code: ['"]?ERR_ASSERTION['"]?\s*$/m.test(failure) || !/^\s*actual:/m.test(failure) || !/^\s*expected:/m.test(failure)) return false
  const frame = /stack: [^\n]*\n\s*[^\n]*?((?:file:\/\/|\/|[A-Za-z]:[\\/])[^()\n]+?):(\d+):(\d+)\)?\s*$/m.exec(failure)
  if (!frame) return false
  try {
    const target = resolve(cwd, file)
    if (resolve(frame[1]!.startsWith('file:') ? fileURLToPath(frame[1]!) : frame[1]!) !== target) return false
    const line = Number(frame[2]), column = Number(frame[3])
    const lines = source.split('\n')
    if (line < 1 || line > lines.length || column < 1 || column > lines[line-1]!.length + 1) return false
    const offset = lines.slice(0,line-1).reduce((length, text) => length + text.length + 1, 0) + column - 1
    const program = parse(source, {ecmaVersion:'latest',sourceType:'module'})
    const namespaces = new Set<string>(), assertions = new Set<string>(), products = new Set<string>()
    const owned = paths.map(path => resolve(cwd, path))
    for (const declaration of program.body) {
      if (declaration.type !== 'ImportDeclaration' || typeof declaration.source.value !== 'string') continue
      const specifier = declaration.source.value
      if (/^(?:node:)?assert(?:\/strict)?$/.test(specifier)) {
        for (const entry of declaration.specifiers) {
          if (entry.type !== 'ImportSpecifier') namespaces.add(entry.local.name)
          else if (entry.imported.type === 'Identifier' && entry.imported.name === 'strict') namespaces.add(entry.local.name)
          else if (entry.imported.type === 'Identifier' && comparisons.has(entry.imported.name)) assertions.add(entry.local.name)
        }
      } else if (specifier.startsWith('.')) {
        const path = resolve(dirname(target), specifier)
        if (owned.some(owner => path === owner || path.startsWith(owner + sep))) {
          for (const entry of declaration.specifiers) products.add(entry.local.name)
        }
      }
    }
    function importedName(node: Node): string | undefined {
      const value = node as AnyNode
      return value.type === 'Identifier' ? value.name : value.type === 'MemberExpression' ? importedName(value.object) : undefined
    }
    const candidates = [...nodes(program)]
    // A shadowed name no longer proves an import was exercised at the failed assertion.
    for (const entry of candidates) {
      const declared = entry.type === 'VariableDeclarator' ? namesIn(entry.id)
        : entry.type === 'FunctionDeclaration' || entry.type === 'FunctionExpression' || entry.type === 'ArrowFunctionExpression'
        ? entry.params.flatMap(namesIn) : []
      for (const name of declared) { products.delete(name); namespaces.delete(name); assertions.delete(name) }
    }
    for (const entry of candidates) {
      if (entry.type !== 'CallExpression' || offset < entry.start || offset >= entry.end || !entry.arguments[0]) continue
      const fn = entry.callee
      const isAssertion = fn.type === 'Identifier' && assertions.has(fn.name) || fn.type === 'MemberExpression' && !fn.computed
        && fn.object.type === 'Identifier' && namespaces.has(fn.object.name) && fn.property.type === 'Identifier' && comparisons.has(fn.property.name)
      if (isAssertion && [...nodes(entry.arguments[0])].some(node => node.type === 'CallExpression' && products.has(importedName(node.callee) ?? ''))) return true
    }
  } catch { /* An unrecognized stack, source format, or assertion has no attributable clause. */ }
  return false
}
