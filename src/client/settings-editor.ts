import type { LayaSettings, LayaView } from '../laya/types.ts'
import type { ReviewerView } from '../reviewer-wire.ts'
import type { Request, Snapshot } from '../wire.ts'
import type { Key } from './locales.ts'

export interface SettingsActions {
  act(request: Request): Promise<Snapshot>
  layaStatus(): Promise<LayaView>
  saveLaya(patch: Partial<LayaSettings>): Promise<LayaView>
  reconnect(): Promise<LayaView>
}

export interface SaveStatus {
  label?: Key
  state: 'idle' | 'saving' | 'saved' | 'error'
  error: string
  retry(): void
}

export class SaveGroup<T extends object> implements SaveStatus {
  label?: Key
  state: SaveStatus['state'] = 'idle'
  error = ''
  private pending: Partial<T> = {}
  private writing?: Partial<T>

  constructor(public saved: T, private write: (patch: Partial<T>) => Promise<T>, private notify: () => void) {}

  get value(): T { return { ...this.saved, ...this.writing, ...this.pending } }

  change(patch: Partial<T>, label: Key) {
    this.label = label
    Object.assign(this.pending, patch)
    this.retry()
  }

  retry() {
    if (this.writing) this.notify()
    else if (Object.keys(this.pending).length) void this.flush()
  }

  private async flush() {
    const patch = this.pending
    this.pending = {}
    this.writing = patch
    this.state = 'saving'
    this.error = ''
    this.notify()
    try {
      this.saved = await this.write(patch)
      this.state = 'saved'
    } catch (error) {
      const hasNewEdits = Object.keys(this.pending).length > 0
      this.pending = { ...patch, ...this.pending }
      this.state = 'error'
      this.error = error instanceof Error ? error.message : String(error)
      if (!hasNewEdits) {
        this.writing = undefined
        this.notify()
        return
      }
    }
    this.writing = undefined
    if (Object.keys(this.pending).length) this.retry()
    else this.notify()
  }
}

function sections(settings: Snapshot['settings']) {
  const { independentReview, nonCodingMode, reviewerArbitration: _retiredArbitration, reviewerArbitrationMargin: _retiredMargin, reviewerRole = 'advisory',
    reviewerSignals = 'off', reviewerSignalGates = {}, testGuard = 'gate', autoDelegate, maxDelegates, maxCost, inputPerMillion, outputPerMillion, maxModelTokens, confirmPlan, ...budget } = settings
  return {
    policy: { independentReview, nonCodingMode, reviewerRole, reviewerSignals, reviewerSignalGates, testGuard },
    delegation: { autoDelegate, maxDelegates }, budget,
    cost: { maxCost, inputPerMillion, outputPerMillion, maxModelTokens },
  }
}

function createGroups(editor: SettingsEditor, snapshot: Snapshot, laya: LayaView) {
  const { actions, notify } = editor
  const settings = sections(snapshot.settings)
  return {
    policy: new SaveGroup(settings.policy, async ({independentReview, ...patch}) => {
      const saved = await actions.act({op:'saveReviewPolicy', ...patch,
        ...(independentReview === undefined ? {} : {enabled:independentReview})})
      return sections(saved.settings).policy
    }, notify),
    delegation: new SaveGroup(settings.delegation, async patch =>
      sections((await actions.act({op:'saveReviewPolicy', ...patch})).settings).delegation, notify),
    budget: new SaveGroup(settings.budget, async patch => sections((await actions.act({op:'save', ...patch})).settings).budget, notify),
    cost: new SaveGroup(settings.cost, async patch => sections((await actions.act({op:'save', ...patch})).settings).cost, notify),
    loop: new SaveGroup(snapshot.loop, async loop => (await actions.act({op:'saveLoop', loop})).loop, notify),
    reviewer: new SaveGroup({...snapshot.reviewer.settings, apiKey:''}, async ({apiKey, ...reviewer}) => {
      const saved = await actions.act({op:'patchReviewer', reviewer, ...(apiKey ? {apiKey} : {})})
      editor.reviewer = saved.reviewer
      return {...saved.reviewer.settings, apiKey:''}
    }, notify),
    laya: new SaveGroup(laya.settings, async patch => {
      editor.laya = await actions.saveLaya(patch)
      return editor.laya.settings
    }, notify),
  }
}

/** The editor belongs to the plugin so a closing settings pane can finish its last write. */
export class SettingsEditor {
  groups?: ReturnType<typeof createGroups>
  reviewer?: ReviewerView
  laya?: LayaView
  loadError = ''
  private revision = 0
  private opening = 0
  private listeners = new Set<() => void>()

  constructor(public actions: SettingsActions) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  version = () => this.revision
  notify = () => { this.revision++; for (const listener of this.listeners) listener() }

  async open() {
    // Keep queued or failed edits when the user closes and immediately reopens settings.
    if (this.groups && Object.values(this.groups).some(group => group.state === 'saving' || group.state === 'error')) return
    const ticket = ++this.opening
    const revision = this.revision
    try {
      const [snapshot, laya] = await Promise.all([this.actions.act({op:'settings'}), this.actions.layaStatus()])
      if (ticket !== this.opening || revision !== this.revision) return
      this.groups = createGroups(this, snapshot, laya)
      this.reviewer = snapshot.reviewer
      this.laya = laya
      this.loadError = ''
    } catch (error) {
      if (ticket !== this.opening || revision !== this.revision) return
      this.loadError = error instanceof Error ? error.message : String(error)
    }
    this.notify()
  }
}
