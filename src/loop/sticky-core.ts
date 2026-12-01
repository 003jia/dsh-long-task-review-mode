/** Pure, peer-free sticky-note normalization, expiry, banner formatting and schema definitions. */
import { z } from 'zod'
import type { StickyNote, StickyView } from '../panel/types.ts'

export const STICKY_RECORD_TYPE = 'plugin:long-task/sticky' as const
export const STICKY_PROJECTION_KEY = 'claude-loop-sticky' as const
export const STICKY_MAX_CHARS = 240
export const DEFAULT_STICKY_TTL_MINUTES = 30

export const stickyNoteSchema = z.object({
  current: z.string().max(STICKY_MAX_CHARS),
  next: z.string().max(STICKY_MAX_CHARS),
  blocked: z.string().max(STICKY_MAX_CHARS),
  updatedAt: z.number().nonnegative(),
  ttlMs: z.number().positive(),
  source: z.enum(['model', 'user']),
  jobId: z.string().nullable(),
})

export const stickyRecordSchema = stickyNoteSchema.nullable()
export const stickyViewSchema = z.object({ note: stickyNoteSchema.nullable() })

export function emptyStickyView(): StickyView {
  return { note: null }
}

export function normalizeStickyField(value: unknown, maxChars = STICKY_MAX_CHARS): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/gu, ' ').trim().slice(0, maxChars)
}

export function isStickyExpired(note: StickyNote | null | undefined, now = Date.now()): boolean {
  if (!note) return true
  if (note.updatedAt <= 0 || note.ttlMs <= 0) return true
  return now - note.updatedAt >= note.ttlMs
}

export function formatStickyBanner(note: StickyNote, now = Date.now()): string {
  const parts: string[] = []
  if (note.current) parts.push(`当前：${note.current}`)
  if (note.next) parts.push(`下一步：${note.next}`)
  if (note.blocked) parts.push(`阻塞：${note.blocked}`)
  if (parts.length === 0) return ''
  const remMin = Math.max(1, Math.ceil(Math.max(0, note.ttlMs - (now - note.updatedAt)) / 60000))
  const tag = note.source === 'user' ? '（用户置顶）' : ''
  return `【本轮即时贴${tag}】${parts.join('；')}（剩余约 ${remMin}m）\n仅用于当前短期执行定位；切换步骤时用 sticky_note(update) 整张覆盖，任务交付前请用 sticky_note(clear) 清除。`
}
