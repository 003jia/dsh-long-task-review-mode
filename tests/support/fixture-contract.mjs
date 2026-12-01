import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

// The expected bytes are fixed by the fixture before the delivery tool runs.
export function fileContentCheck(root, requirement, artifact, expected) {
  const file = 'verify-' + artifact.replaceAll('/', '-') + '.test.mjs'
  const source = [
    "import test from 'node:test'",
    "import assert from 'node:assert/strict'",
    "import {readFileSync} from 'node:fs'",
    `test(${JSON.stringify(artifact)}, () => assert.equal(readFileSync(${JSON.stringify(artifact)}, 'utf8'), ${JSON.stringify(expected)}))`,
  ].join('\n')
  writeFileSync(join(root, file), source)
  return [{requirement, file}]
}

/** Mount the released executor and authorize only known test-fixture commands. */
export function fixtureCheckServices(ctx, cwd, files, extraCommands = []) {
  // Electron is running a separate desktop fixture. Node otherwise suppresses the
  // real nested TAP run when its parent process was launched by node --test.
  delete process.env.NODE_TEST_CONTEXT
  ctx.on('approval/request', request => {
    const prefix = 'Long-task plan check: '
    if (request.toolName !== 'bash' || !request.reason?.startsWith(prefix)) return 'denied'
    const command = request.reason.slice(prefix.length)
    const valid = files.some(file => {
      const tokens = command.split(' ').filter(Boolean)
      return tokens[0] === 'node' && tokens.includes('--test') && tokens.every((token, i) =>
        i === 0 || ['--test', '--test-reporter=tap', '--',
          file, './' + file, "'" + file + "'", "'./" + file + "'"].includes(token))
        && tokens.at(-1).replaceAll("'", '').replace(/^\.\//, '') === file
    })
    return valid || extraCommands.includes(command) ? 'allowed-once' : 'denied'
  })
  return [
    {id:'check-process',name:'@deepseek-ai/dsh-subprocess-local'},
    {id:'check-shell',name:'@deepseek-ai/dsh-bash-local',config:{cwd}},
    {id:'check-approval',name:'@deepseek-ai/dsh-user-approval',config:{policy:'ask'}},
  ]
}
