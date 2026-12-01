/** Export locally held review events. Preserve independent labels when refreshing unchanged samples. */
import {readFileSync, writeFileSync, renameSync, rmSync, mkdirSync} from 'node:fs'
import {resolve, dirname, basename, join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {zstdDecompressSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import {samplesFromJournal} from '../tests/support/review-samples.mjs'

const {values,positionals} = parseArgs({allowPositionals:true,options:{out:{type:'string'}}})
if (positionals.length !== 1) throw new Error('Usage: node scripts/export-review-samples.mjs <session.jsonl[.zstd]> [--out file]')
const file = resolve(positionals[0])
const bytes = readFileSync(file)
// DSH appends a separate Zstandard frame on each flush. Node's synchronous decoder
// returns one frame at a time and exposes the consumed compressed byte count.
const frames = []
if (file.endsWith('.zstd')) {
  for (let offset = 0; offset < bytes.length;) {
    const {buffer,engine} = zstdDecompressSync(bytes.subarray(offset),{info:true})
    if (!engine.bytesWritten) throw new Error('Could not advance through the compressed journal')
    frames.push(buffer)
    offset += engine.bytesWritten
  }
}
const lines = (file.endsWith('.zstd') ? Buffer.concat(frames) : bytes).toString('utf8').split(/\r?\n/)
let session
for (const line of lines) {
  let row
  try { row = JSON.parse(line) } catch { continue }
  if (row?.type === 'session' && typeof row.id === 'string') { session = row.id; break }
}
session ??= /^session-/.test(basename(dirname(file))) ? basename(dirname(file)) : basename(file).replace(/\.jsonl(?:\.zstd)?$/,'')
const short = session.replace(/^session-/, '').slice(0,8)
if (!/^[\w-]{1,8}$/.test(short)) throw new Error('Invalid session identifier in journal metadata')
const samples = samplesFromJournal(lines,session)
const out = values.out ? resolve(values.out) : resolve(import.meta.dirname,'../../../skill-checks/long-task-review-samples',short+'.json')
let prior
try { prior = JSON.parse(readFileSync(out,'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
if (prior) {
  if (!Array.isArray(prior)) throw new Error('Existing export must be an array')
  const previous = new Map(prior.map(sample=>[sample.id,sample]))
  for (const sample of samples) {
    const old = previous.get(sample.id)
    if (old && ['good','bad'].includes(old.label) && JSON.stringify(old.request) === JSON.stringify(sample.request)) {
      sample.label = old.label
      if (old.labelSource) sample.labelSource = old.labelSource
      previous.delete(sample.id)
    }
  }
  if ([...previous.values()].some(sample=>['good','bad'].includes(sample.label))) {
    throw new Error('The input no longer matches previously labeled samples. Use --out to export it to a new file.')
  }
}
mkdirSync(dirname(out), {recursive:true})
const pending = join(dirname(out), '.'+basename(out)+'.'+randomUUID()+'.tmp')
try {
  writeFileSync(pending, JSON.stringify(samples,null,2)+'\n', {flag:'wx',mode:0o600})
  renameSync(pending,out)
} finally { rmSync(pending,{force:true}) }
console.log(`Exported ${samples.length} item assessments to ${out}`)
