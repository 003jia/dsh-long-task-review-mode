import assert from 'node:assert/strict'
import test from 'node:test'
import {
  STICKY_MAX_CHARS,
  emptyStickyView,
  formatStickyBanner,
  isStickyExpired,
  normalizeStickyField,
  stickyNoteSchema,
  stickyViewSchema,
} from '../src/loop/sticky-core.ts'

test('normalizeStickyField collapses whitespace and caps at 240 chars', () => {
  assert.equal(normalizeStickyField('  修复\n  登录接口\t返回  '), '修复 登录接口 返回')
  assert.equal(normalizeStickyField('a'.repeat(300)).length, STICKY_MAX_CHARS)
  assert.equal(normalizeStickyField(null), '')
  assert.equal(normalizeStickyField(123), '')
})

test('isStickyExpired respects updatedAt and ttlMs boundaries', () => {
  const note = {
    current: '修复单测',
    next: '跑全量回归',
    blocked: '',
    updatedAt: 1_000_000,
    ttlMs: 1_800_000,
    source: 'model',
    jobId: 'job-1',
  }
  assert.equal(isStickyExpired(note, 1_000_000), false)
  assert.equal(isStickyExpired(note, 2_799_999), false)
  assert.equal(isStickyExpired(note, 2_800_000), true)
  assert.equal(isStickyExpired(null, 1_000_000), true)
})

test('formatStickyBanner includes active fields, source tag and remaining minutes', () => {
  const now = 1_000_000 + 600_000 // 10 min elapsed of 30 min
  const text = formatStickyBanner({
    current: '检查 jobs.ts',
    next: '补齐测试',
    blocked: '等待接口说明',
    updatedAt: 1_000_000,
    ttlMs: 1_800_000,
    source: 'user',
    jobId: 'job-1',
  }, now)
  assert.match(text, /本轮即时贴（用户置顶）/)
  assert.match(text, /当前：检查 jobs\.ts/)
  assert.match(text, /下一步：补齐测试/)
  assert.match(text, /阻塞：等待接口说明/)
  assert.match(text, /剩余约 20m/)
})

test('stickyNoteSchema and stickyViewSchema validate projection payloads strictly', () => {
  assert.deepEqual(stickyViewSchema.parse(emptyStickyView()), { note: null })
  const parsed = stickyNoteSchema.parse({
    current: '步骤 1',
    next: '步骤 2',
    blocked: '',
    updatedAt: 10_000,
    ttlMs: 1_800_000,
    source: 'model',
    jobId: 'job-A',
  })
  assert.equal(parsed.jobId, 'job-A')
  assert.throws(() => stickyNoteSchema.parse({ ...parsed, current: 'x'.repeat(241) }))
})
