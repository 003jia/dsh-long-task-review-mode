/** Compact per-name invocation counts using the shared SegmentedControl primitive. */
import { useId, useState } from 'react'
import { SegmentedControl } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { ToolUsageView } from '../types.ts'
import css from './LoopPanel.module.css'

/** Read-only counters with a turn/session SegmentedControl; per-tool breakdown stays collapsed by default. */
export function ToolUsage({
  usage,
  turnMetrics,
  t,
}: {
  usage: ToolUsageView | undefined
  turnMetrics?: { steps: number; calls: number; failed: number } | undefined
  t: PropsLocale<'loopFlow'>['t']
}) {
  const [scope, setScope] = useState<'current' | 'session'>('current')
  const baseId = useId()
  const stats = usage?.[scope]
  const options = [
    { value: 'current' as const, label: t('thisTurn') },
    { value: 'session' as const, label: t('wholeSession') },
  ]
  return (
    <section className={css.usage} aria-label={t('toolUsage')} data-tool-usage>
      <header className={css.sectionHeader}>
        <h3>{t('toolUsage')}</h3>
        <SegmentedControl
          id={baseId}
          label={t('usageScope')}
          value={scope}
          options={options}
          onChange={setScope}
          className={css.scopeSwitch}
        />
      </header>
      {turnMetrics && scope === 'current' && (
        <div className={css.compactMetrics}>
          <span>{t('steps')} <strong>{turnMetrics.steps}</strong></span>
          <span>·</span>
          <span>{t('calls')} <strong>{turnMetrics.calls}</strong></span>
          {turnMetrics.failed > 0 && (
            <>
              <span>·</span>
              <span className={css.metricWarn}>{t('failures')} <strong>{turnMetrics.failed}</strong></span>
            </>
          )}
        </div>
      )}
      <div id={`${baseId}-${scope}-panel`} aria-labelledby={`${baseId}-${scope}`}>
        {stats === undefined ? (
          <p className={css.notice}>{t('usageUnavailable')}</p>
        ) : stats.tools.length === 0 ? (
          <p className={css.notice}>{t('usageEmpty')}</p>
        ) : (
          <details className={css.usageDetails}>
            <summary>
              <span>{t('usageByTool')}</span>
              <span className={css.summaryMeta}>
                {stats.total} {t('usageTimes')} · {stats.tools.length} {t('toolKinds')}
                {stats.error > 0 ? ` · ${t('toolError')} ${stats.error}` : ''}
              </span>
            </summary>
            <ol className={css.usageList}>
              {stats.tools.map(tool => (
                <li key={tool.name} data-usage-tool={tool.name}>
                  <div>
                    <code title={tool.name}>{tool.name}</code>
                    <strong>{tool.total} {t('usageTimes')}</strong>
                  </div>
                  <p>
                    {t('success')} {tool.success} · {t('toolError')} {tool.error}
                    {tool.running > 0 && <> · {t('pending')} {tool.running}</>}
                    {tool.interrupted > 0 && <> · {t('interruptedTool')} {tool.interrupted}</>}
                  </p>
                </li>
              ))}
            </ol>
            <p className={css.usageHint}>{t('usageHint')}</p>
          </details>
        )}
      </div>
    </section>
  )
}
