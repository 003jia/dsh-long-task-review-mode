import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { Button, SegmentedControl, StateDot, type StateDotState } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsRuntime, PropsLocale, InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import type { ReviewerSettings } from '../reviewer-wire.ts'
import type { Key } from './locales.ts'
import type { LoopSettings } from '../wire.ts'
import { currentPreset, presets } from './presets.ts'
import { SettingsEditor } from './settings-editor.ts'
import { signalKeys } from './signal-labels.ts'
import { Choice, Edit, Feedback, Toggle } from './SettingField.tsx'
import css from './LongTask.module.css'

type Props = PropsRuntime<'settings.section'> & PropsLocale<'longTask'> & InjectFace<{ editor: SettingsEditor }>

const budgetFields = [
  ['threshold', 'threshold', 0, 100, 'any'],
  ['noProgressLimit', 'noProgress', 1, 20, 1],
  ['maxToolCalls', 'tools', 1, 100000, 1],
  ['maxAssessments', 'assessments', 1, 10000, 1],
  ['maxMinutes', 'minutes', 1, 10080, 'any'],
] as const

const costFields = [
  ['maxModelTokens', 'tokens', 1000, 1000000000],
  ['maxCost', 'cost', 0, 1000000],
  ['inputPerMillion', 'inputPrice', 0, 1000000],
  ['outputPerMillion', 'outputPrice', 0, 1000000],
] as const

const loopFields = [
  ['snipAtRatio', 0, 1, 'any'],
  ['compactAtRatio', 0, 1, 'any'],
  ['turnTokenBudget', 0, 1000000000, 1],
  ['budgetCompletionRatio', 0, 1, 'any'],
  ['budgetDiminishingDelta', 0, 1000000000, 1],
  ['maxTokensRecoveryLimit', 0, 1000, 1],
  ['layaReviewMaxRepairs', 0, 10, 1],
  ['layaReviewTimeoutMs', 1000, 3600000, 1],
  ['layaReviewStallRounds', 0, 100, 1],
] as const

const disciplineMainFields = [
  ['disciplineCallLimit', 0, 10000, 1, 50],
  ['disciplineTurnTokens', 0, 1000000000, 1, 5000000],
  ['disciplineContextWarn', 0, 10000000, 1, 150000],
] as const

const disciplineAdvFields = [
  ['disciplineMinRounds', 1, 100, 1, 3],
  ['disciplineReviewAt', 0, 100000, 1, 100],
  ['disciplineSessionStop', 0, 100000, 1, 200],
  ['disciplineStopAfter', 0, 20, 1, 2],
  ['disciplineStickyTtlMinutes', 1, 240, 1, 30],
] as const

function serviceDot(phase: string): StateDotState {
  if (phase === 'ready') return 'done'
  if (phase === 'connecting' || phase === 'checking') return 'ongoing'
  if (phase === 'failed') return 'error'
  if (phase === 'configured') return 'warning'
  return 'idle'
}

export function Settings({ editor, t }: Props) {
  useSyncExternalStore(editor.subscribe, editor.version)
  useEffect(() => { void editor.open() }, [editor])
  const signalTabs = useId()
  const testGuardTabs = useId()
  const disciplineTabs = useId()
  const presetRevision = useRef(0)
  const revision = presetRevision.current
  const [testing, setTesting] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const groups = editor.groups, reviewer = editor.reviewer, laya = editor.laya
  const loadError = editor.loadError && (
    <p role="alert" className={css.error}>
      {editor.loadError} <Button variant="outline" onClick={() => void editor.open()}>{t('retry')}</Button>
    </p>
  )
  if (!groups || !reviewer || !laya) {
    return <section className={css.settings}>{loadError || <p className={css.muted}>{t('loading')}</p>}</section>
  }

  const { policy, delegation, budget, cost, loop } = groups
  const review = groups.reviewer, local = groups.laya
  const remote = review.value, prefs = local.value
  const activePreset = currentPreset(loop.saved)

  // A preset supersedes an unfinished edit to the same parameter, including invalid local text.
  const editParameter = (patch: Partial<LoopSettings>, name: Key) => {
    if (revision === presetRevision.current || !(name in presets[0].values)) loop.change(patch, name)
  }

  const reviewBusy = testing || review.state === 'saving' || review.state === 'error'
  const localBusy = reconnecting || testing || local.state === 'saving' || local.state === 'error'

  const test = async (backend: ReviewerSettings['backend']) => {
    setTesting(true); setActionError(''); setNotice('')
    try {
      const snapshot = await editor.actions.act({ op: 'testReviewer', backend })
      editor.reviewer = snapshot.reviewer
      setNotice(t('testPassed'))
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
      const snapshot = await editor.actions.act({ op: 'settings' }).catch(() => null)
      if (snapshot) editor.reviewer = snapshot.reviewer
    } finally {
      editor.notify()
      setTesting(false)
    }
  }

  const reconnect = async () => {
    setReconnecting(true); setActionError(''); setNotice('')
    try {
      const nextLaya = await editor.actions.reconnect()
      editor.laya = nextLaya
      if (nextLaya.phase === 'ready') setNotice(t('reconnected'))
      else setActionError(nextLaya.error || t('reconnectFailed'))
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    } finally {
      editor.notify()
      setReconnecting(false)
    }
  }

  const enableLayaQuick = () => {
    setActionError(''); setNotice('')
    local.change({ enabled: true }, 'enabled')
  }

  const activePhase = remote.backend === 'laya' ? laya.phase : reviewer.phase

  return (
    <section className={css.settings}>
      {loadError}
      <p className={css.muted}>{t('autoSaveHint')}</p>

      <div className={css.group}>
        <h3>{t('reviewerTitle')}</h3>
        <p className={css.muted}>{t('reviewerHint')}</p>

        {policy.value.independentReview && remote.backend === 'laya' && !prefs.enabled && (
          <div role="status" className={css.warningBanner} data-laya-disabled-warning="">
            <span>{t('layaFirstUse')}</span>
            <Button variant="outline" disabled={localBusy} onClick={enableLayaQuick}>{t('enableLayaNow')}</Button>
          </div>
        )}

        <Toggle
          name="independentReview"
          t={t}
          group={policy}
          value={policy.value.independentReview}
          change={v => policy.change({ independentReview: v }, 'independentReview')}
        />
        <div className={css.control}>
          <div className={css.segmentedRow}>
            <span>{t('reviewerSignals')}</span>
            <SegmentedControl id={signalTabs} label={t('reviewerSignals')} value={policy.value.reviewerSignals}
              options={[{value:'off',label:t('signalOff')},{value:'observe',label:t('signalObserve')},{value:'gate',label:t('signalGate')}]}
              onChange={reviewerSignals => policy.change({reviewerSignals}, 'reviewerSignals')} />
          </div>
          {(['off','observe','gate'] as const).map(mode => (
            <div key={mode} id={`${signalTabs}-${mode}-panel`} role="tabpanel" aria-labelledby={`${signalTabs}-${mode}`} hidden={mode !== policy.value.reviewerSignals}>
              {mode === 'observe' && <p className={css.muted}>{t('signalObserveHint')}</p>}
              {mode === 'gate' && policy.value.reviewerSignals === 'gate' && <>
                <p className={css.muted}>{t('signalGateHint')}</p>
                {signalKeys.map(key => {
                  const name = key.slice('signal_'.length)
                  const value = policy.value.reviewerSignalGates[name]
                  return <Edit key={key} name={key} group={policy} t={t} type="number" required={false} min={0} max={100} step="any"
                    value={value === undefined ? '' : Number((100 * value).toFixed(8))}
                    change={text => {
                      const gates = {...policy.value.reviewerSignalGates}
                      if (!text.trim()) delete gates[name]
                      else gates[name] = Number(text) / 100
                      policy.change({reviewerSignalGates:gates}, key)
                    }} />
                })}
              </>}
            </div>
          ))}
          <Feedback group={policy} name="reviewerSignals" t={t} />
        </div>
        <div className={css.control}>
          <div className={css.segmentedRow}>
            <span>{t('testGuard')}</span>
            <SegmentedControl id={testGuardTabs} label={t('testGuard')} value={policy.value.testGuard ?? 'gate'}
              options={[{value:'off',label:t('testGuardOff')},{value:'observe',label:t('testGuardObserve')},{value:'gate',label:t('testGuardGate')}]}
              onChange={testGuard => policy.change({testGuard}, 'testGuard')} />
          </div>
          <p className={css.muted}>
            {t((policy.value.testGuard ?? 'gate') === 'gate' ? 'testGuardGateHint' : (policy.value.testGuard ?? 'gate') === 'observe' ? 'testGuardObserveHint' : 'testGuardOffHint')}
          </p>
          <Feedback group={policy} name="testGuard" t={t} />
        </div>
        <Choice
          name="nonCodingMode"
          t={t}
          group={policy}
          value={policy.value.nonCodingMode}
          options={[['direct', t('ncDirect')], ['selfCheck', t('ncSelfCheck')], ['independent', t('ncIndependent')]]}
          change={v => policy.change({ nonCodingMode: v }, 'nonCodingMode')}
        />
        <p className={css.muted}>{t('routingHint')}</p>
        <p className={css.muted}>{t('checksHint')}</p>

        <Choice
          name="reviewerBackend"
          t={t}
          group={review}
          disabled={testing}
          value={remote.backend}
          options={[['laya', t('localLaya')], ['jev', t('cloudJev')], ['subagent', t('subagentReviewer')]]}
          change={v => { setActionError(''); setNotice(''); review.change({ backend: v }, 'reviewerBackend') }}
        />

        <div className={css.backendPanel} data-active-backend={remote.backend}>
          <div className={css.backendStatusRow}>
            <StateDot state={serviceDot(activePhase)} size={activePhase === 'connecting' || activePhase === 'checking' ? 12 : 8} />
            <strong>{t(remote.backend === 'jev' ? 'cloudJev' : remote.backend === 'subagent' ? 'subagentReviewer' : 'localLaya')}</strong>
            <span className={css.muted}>· {t(activePhase as Key)}</span>
            {remote.backend === 'laya' && laya.actualDevice && (
              <span className={css.muted}>· {t('actualDevice')}: {laya.actualDevice}</span>
            )}
          </div>

          {remote.backend === 'laya' && (
            <>
              {laya.error && <p role="alert" className={css.error}>{laya.error}</p>}
              <Toggle
                name="enabled"
                t={t}
                group={local}
                value={prefs.enabled}
                disabled={testing || reconnecting}
                change={enabled => local.change({ enabled }, 'enabled')}
              />
              <Edit
                name="launcher"
                t={t}
                group={local}
                required
                value={prefs.launcher}
                disabled={testing || reconnecting}
                change={launcher => local.change({ launcher }, 'launcher')}
              />
              <Choice
                name="device"
                t={t}
                group={local}
                value={prefs.device}
                disabled={testing || reconnecting}
                options={[
                  ['auto', t('deviceAuto')],
                  ['cpu', t('deviceCpu')],
                  ['mps', t('deviceMps')],
                  ['cuda', t('deviceCuda')],
                ]}
                change={device => local.change({ device }, 'device')}
              />
              <Edit
                name="localModels"
                t={t}
                group={local}
                required
                value={prefs.models.join(', ')}
                disabled={testing || reconnecting}
                change={v => local.change({ models: v.split(',').map(name => name.trim()) }, 'localModels')}
              />
              {(['preload', 'offline'] as const).map(name => (
                <Toggle
                  key={name}
                  name={name}
                  t={t}
                  group={local}
                  value={prefs[name]}
                  disabled={testing || reconnecting}
                  change={v => local.change({ [name]: v }, name)}
                />
              ))}
              <Edit
                name="localTimeout"
                t={t}
                group={local}
                type="number"
                min={1000}
                max={3600000}
                value={prefs.timeoutMs}
                disabled={testing || reconnecting}
                change={v => local.change({ timeoutMs: Number(v) }, 'localTimeout')}
              />
              <div className={css.actions}>
                <Button variant="outline" disabled={localBusy} onClick={() => void reconnect()}>{t('reconnect')}</Button>
                <Button variant="outline" disabled={localBusy || laya.phase !== 'ready'} onClick={() => void test('laya')}>{t('testLaya')}</Button>
              </div>
              {laya.tools.length > 0 && (
                <details className={css.subDetails}>
                  <summary>{t('availableTools')} ({laya.tools.length})</summary>
                  {laya.tools.map(tool => (
                    <details key={tool.name} className={css.subDetails}>
                      <summary>{tool.name}</summary>
                      <p className={css.muted}>{tool.description}</p>
                      <pre className={css.code}>{tool.schema}</pre>
                    </details>
                  ))}
                </details>
              )}
            </>
          )}

          {remote.backend === 'jev' && (
            <>
              <p className={css.muted}>{t('jevProtocol')} · {t(reviewer.credentialConfigured ? 'keySaved' : 'keyMissing')}</p>
              {reviewer.error && <p role="alert" className={css.error}>{reviewer.error}</p>}
              <Edit
                name="endpoint"
                t={t}
                group={review}
                value={remote.endpoint}
                disabled={testing}
                change={endpoint => review.change({ endpoint, apiKey: '' }, 'endpoint')}
              />
              <Edit
                name="jevModel"
                t={t}
                group={review}
                required
                value={remote.model}
                disabled={testing}
                change={model => review.change({ model }, 'jevModel')}
              />
              <Edit
                name="apiKey"
                t={t}
                group={review}
                type="password"
                autoComplete="new-password"
                value={remote.apiKey}
                placeholder={t(reviewer.credentialConfigured ? 'keyKeep' : 'keyMissing')}
                disabled={testing}
                change={key => { if (key.trim() || remote.apiKey) review.change({ apiKey: key.trim(), endpoint: remote.endpoint }, 'apiKey') }}
              />
              <Edit
                name="jevTimeout"
                t={t}
                group={review}
                type="number"
                min={1000}
                max={3600000}
                value={remote.timeoutMs}
                disabled={testing}
                change={v => review.change({ timeoutMs: Number(v) }, 'jevTimeout')}
              />
              <Toggle
                name="jevCodeEvidence"
                t={t}
                group={review}
                disabled={testing}
                value={remote.codeEvidence}
                change={v => review.change({ codeEvidence: v }, 'jevCodeEvidence')}
              />
              <p className={css.muted}>{t('cloudHint')}</p>
              <div className={css.actions}>
                <Button variant="outline" disabled={reviewBusy || !reviewer.credentialConfigured} onClick={() => void test('jev')}>{t('testJev')}</Button>
              </div>
            </>
          )}

          {remote.backend === 'subagent' && (
            <>
              <p className={css.muted}>{t('subagentHint')}</p>
              {reviewer.error && <p role="alert" className={css.error}>{reviewer.error}</p>}
              {([
                ['subagentProvider', 'subagentProviderAuto'],
                ['subagentModelProvider', 'subagentModelProviderInherit'],
                ['subagentModel', 'subagentModelInherit'],
              ] as const).map(([name, placeholder]) => (
                <Edit
                  key={name}
                  name={name}
                  t={t}
                  group={review}
                  value={remote[name]}
                  disabled={testing}
                  placeholder={t(placeholder)}
                  change={value => review.change({ [name]: value }, name)}
                />
              ))}
              <Edit
                name="subagentTimeout"
                t={t}
                group={review}
                type="number"
                min={1000}
                max={3600000}
                value={remote.timeoutMs}
                disabled={testing}
                change={v => review.change({ timeoutMs: Number(v) }, 'subagentTimeout')}
              />
              <div className={css.actions}>
                <Button variant="outline" disabled={reviewBusy} onClick={() => void test('subagent')}>{t('testSubagent')}</Button>
              </div>
            </>
          )}

          {testing && (
            <p role="status" className={css.muted}>
              {t('checking')}{' '}
              <Button variant="outline" onClick={() => void editor.actions.act({ op: 'cancelReviewerTest' }).catch(e => setActionError(String(e)))}>
                {t('cancelTest')}
              </Button>
            </p>
          )}
          {actionError && <p role="alert" className={css.error}>{actionError}</p>}
          {notice && <p role="status" className={css.successNote}>{notice}</p>}
          {reviewer.test && (
            <p role="status" className={css.muted}>
              {reviewer.test.backend === 'jev' ? 'JEV' : reviewer.test.backend === 'subagent' ? t('subagentReviewer') : 'Laya'}
              {' · '}{reviewer.test.model ?? '—'} · {reviewer.test.rate == null ? '—' : (reviewer.test.rate * 100).toFixed(1) + '%'}
              {' · '}{reviewer.test.elapsedMs} ms · {t('testSample')}
            </p>
          )}
        </div>

        <details open={policy.value.reviewerArbitration || undefined}>
          <summary>{t('arbitrationAdvanced')}</summary>
          <Toggle
            name="reviewerArbitration"
            t={t}
            group={policy}
            value={policy.value.reviewerArbitration}
            change={v => policy.change({ reviewerArbitration: v }, 'reviewerArbitration')}
          />
          <Edit
            name="arbitrationMargin"
            t={t}
            group={policy}
            type="number"
            min={0}
            max={20}
            step="any"
            value={policy.value.reviewerArbitrationMargin}
            disabled={!policy.value.reviewerArbitration}
            change={v => policy.change({ reviewerArbitrationMargin: Number(v) }, 'arbitrationMargin')}
          />
          <p className={css.muted}>{t('arbitrationHint')}</p>
        </details>
      </div>

      <div className={css.group}>
        <h3>{t('parallelTitle')}</h3>
        <p className={css.muted}>{t('parallelHint')}</p>
        <Toggle
          name="autoDelegate"
          t={t}
          group={delegation}
          value={delegation.value.autoDelegate}
          change={v => delegation.change({ autoDelegate: v }, 'autoDelegate')}
        />
        <Edit
          name="maxDelegates"
          t={t}
          group={delegation}
          type="number"
          min={1}
          max={8}
          value={delegation.value.maxDelegates}
          disabled={!delegation.value.autoDelegate}
          change={v => delegation.change({ maxDelegates: Number(v) }, 'maxDelegates')}
        />
        <p className={css.muted}>{t('delegateHint')}</p>
      </div>

      <div className={css.group}>
        <h3>{t('budgetsTitle')}</h3>
        <p className={css.muted}>{t('budgetScopeHint')}</p>
        {budgetFields.map(([key, name, min, max, step]) => (
          <Edit
            key={key}
            name={name}
            t={t}
            group={budget}
            type="number"
            min={min}
            max={max}
            step={step}
            value={budget.value[key]}
            change={v => budget.change({ [key]: Number(v) }, name)}
          />
        ))}
        <details>
          <summary>{t('costAdvanced')}</summary>
          <p className={css.muted}>{t('costHint')}</p>
          {costFields.map(([key, name, min, max]) => (
            <Edit
              key={key}
              name={name}
              t={t}
              group={cost}
              type="number"
              min={min}
              max={max}
              step="any"
              value={cost.value[key]}
              change={v => cost.change({ [key]: Number(v) }, name)}
            />
          ))}
        </details>
      </div>

      <div className={css.group}>
        <h3>{t('claudeLoop')}</h3>
        <p className={css.muted}>{t('presetHint')}</p>
        <div className={css.presets} role="group" aria-label={t('claudeLoop')}>
          {presets.map(p => (
            <Button
              variant="outline"
              key={p.name}
              className={css.presetButton}
              aria-pressed={activePreset === p}
              onClick={() => { presetRevision.current++; loop.change(p.values, p.name) }}
            >
              <span>{activePreset === p && <span className={css.presetCheck} aria-hidden="true">✓ </span>}{t(p.name)}</span>
              <span className={css.presetHint}>{t(p.hint)}</span>
            </Button>
          ))}
        </div>
        <p className={css.presetStatus} role="status">
          {t('currentLoop')} <strong>{t(activePreset?.name ?? 'customPreset')}</strong>
        </p>
        {presets.map(p => <Feedback key={p.name} name={p.name} group={loop} t={t} />)}
        <Edit
          key={'turns-' + revision}
          name="maxToolTurns"
          t={t}
          group={loop}
          type="number"
          min={0}
          max={100000}
          value={loop.value.maxToolTurns}
          change={v => editParameter({ maxToolTurns: Number(v) }, 'maxToolTurns')}
        />
        <Choice
          name="loopScope"
          t={t}
          group={loop}
          value={loop.value.scope}
          options={[['long', t('scopeLong')], ['all', t('scopeAll')]]}
          change={scope => loop.change({ scope }, 'loopScope')}
        />
        <p className={css.muted}>{t('scopeHint')}</p>
        <Toggle
          name="deferMcpTools"
          t={t}
          group={loop}
          value={loop.value.deferMcpTools}
          change={v => loop.change({ deferMcpTools: v }, 'deferMcpTools')}
        />
        <p className={css.muted}>{t('toolHint')}</p>
        <p className={css.muted}>{t('deferHint')}</p>
          <Toggle
            name="confirmPlan"
            t={t}
            group={loop}
            value={loop.value.confirmPlan}
            change={v => loop.change({ confirmPlan: v }, 'confirmPlan')}
          />
          <Toggle
            name="disciplineStickyEnabled"
            t={t}
            group={loop}
            value={loop.value.disciplineStickyEnabled ?? true}
            change={v => loop.change({ disciplineStickyEnabled: v }, 'disciplineStickyEnabled')}
          />
          <p className={css.muted}>{t('disciplineStickyHint')}</p>

        <div className={css.subGroup}>
          <h4>{t('disciplineTitle')}</h4>
          <p className={css.muted}>{t('disciplineHint')}</p>
          <div className={css.control}>
            <div className={css.segmentedRow}>
              <span>{t('disciplineMode')}</span>
              <SegmentedControl
                id={disciplineTabs}
                label={t('disciplineMode')}
                value={loop.value.disciplineMode ?? 'guard'}
                options={[
                  { value: 'guard', label: t('disciplineModeGuard') },
                  { value: 'advisory', label: t('disciplineModeAdvisory') },
                  { value: 'observe', label: t('disciplineModeObserve') },
                  { value: 'off', label: t('disciplineModeOff') },
                ]}
                onChange={disciplineMode => loop.change({ disciplineMode }, 'disciplineMode')}
              />
            </div>
            <p className={css.muted}>
              {t(
                (loop.value.disciplineMode ?? 'guard') === 'guard'
                  ? 'disciplineModeGuardHint'
                  : (loop.value.disciplineMode ?? 'guard') === 'advisory'
                    ? 'disciplineModeAdvisoryHint'
                    : (loop.value.disciplineMode ?? 'guard') === 'observe'
                      ? 'disciplineModeObserveHint'
                      : 'disciplineModeOffHint',
              )}
            </p>
            <Feedback group={loop} name="disciplineMode" t={t} />
          </div>
          {(loop.value.disciplineMode ?? 'guard') !== 'off' && (
            <>
              <Choice
                name="disciplineScope"
                t={t}
                group={loop}
                value={loop.value.disciplineScope ?? 'all'}
                options={[
                  ['all', t('disciplineScopeAll')],
                  ['ordinary', t('disciplineScopeOrdinary')],
                ]}
                change={disciplineScope => loop.change({ disciplineScope }, 'disciplineScope')}
              />
              <Toggle
                name="disciplineReplyStats"
                t={t}
                group={loop}
                value={loop.value.disciplineReplyStats ?? true}
                change={v => loop.change({ disciplineReplyStats: v }, 'disciplineReplyStats')}
              />
              {((loop.value.disciplineMode ?? 'guard') === 'guard' || (loop.value.disciplineMode ?? 'guard') === 'advisory') && (
                <>
                  <Toggle
                    name="disciplineReadMemory"
                    t={t}
                    group={loop}
                    value={loop.value.disciplineReadMemory ?? true}
                    change={v => loop.change({ disciplineReadMemory: v }, 'disciplineReadMemory')}
                  />
                  {disciplineMainFields.map(([name, min, max, step, fallback]) => (
                    <Edit
                      key={name}
                      name={name}
                      t={t}
                      group={loop}
                      type="number"
                      min={min}
                      max={max}
                      step={step}
                      value={loop.value[name] ?? fallback}
                      change={v => editParameter({ [name]: Number(v) }, name)}
                    />
                  ))}
                  <details>
                    <summary>{t('disciplineAdvanced')}</summary>
                    {disciplineAdvFields.map(([name, min, max, step, fallback]) => (
                      <Edit
                        key={name}
                        name={name}
                        t={t}
                        group={loop}
                        type="number"
                        min={min}
                        max={max}
                        step={step}
                        value={loop.value[name] ?? fallback}
                        change={v => editParameter({ [name]: Number(v) }, name)}
                      />
                    ))}
                  </details>
                </>
              )}
            </>
          )}
        </div>

        <details>
          <summary>{t('loopAdvanced')}</summary>
          {loopFields.map(([name, min, max, step]) => (
            <Edit
              key={name in presets[0].values ? name + revision : name}
              name={name}
              t={t}
              group={loop}
              type="number"
              min={min}
              max={max}
              step={step}
              value={loop.value[name]}
              change={v => editParameter({ [name]: Number(v) }, name)}
            />
          ))}
          <Edit
            key={'plan-' + revision}
            name="planAgentModel"
            t={t}
            group={loop}
            value={loop.value.planAgentModel ?? ''}
            change={v => editParameter({ planAgentModel: v.trim() || null }, 'planAgentModel')}
          />
          <p className={css.muted}>{t('loopAdvancedHint')}</p>
        </details>
      </div>
    </section>
  )
}
