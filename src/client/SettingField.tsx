import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button, Switch } from '@deepseek-ai/dsh-client-ui-primitives'
import type { Key } from './locales.ts'
import type { SaveStatus } from './settings-editor.ts'
import css from './LongTask.module.css'

type Translate = (key: Key) => string
interface FieldProps {
  name: Key
  group: SaveStatus
  t: Translate
  disabled?: boolean
}

export function Feedback({ group, name, t }: FieldProps) {
  if (group.label !== name) return null
  if (group.state === 'error') {
    return (
      <div role="alert" className={css.error}>
        {t('notSaved')} · {group.error}{' '}
        <Button variant="outline" onClick={() => group.retry()}>{t('retry')}</Button>
      </div>
    )
  }
  return <div role="status" className={css.muted}>{group.state === 'saving' ? t('saving') : t('saved')}</div>
}

export function Toggle({ value, change, ...field }: FieldProps & { value: boolean; change(value: boolean): void }) {
  return (
    <div className={css.control}>
      <div className={css.field}>
        <span>{field.t(field.name)}</span>
        <Switch label={field.t(field.name)} checked={value} disabled={field.disabled} onChange={change} />
      </div>
      <Feedback {...field} />
    </div>
  )
}

export function Choice<T extends string>({
  value, change, options, ...field
}: FieldProps & {
  value: T
  change(value: T): void
  options: readonly (readonly [T, string])[]
}) {
  return (
    <div className={css.control}>
      <label className={css.field}>
        {field.t(field.name)}
        <select
          className={css.controlSelect}
          value={value}
          disabled={field.disabled}
          onChange={event => change(event.target.value as T)}
        >
          {options.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
        </select>
      </label>
      <Feedback {...field} />
    </div>
  )
}

type InputProps = Pick<ComponentProps<'input'>, 'type' | 'min' | 'max' | 'step' | 'placeholder' | 'autoComplete' | 'required'>
interface EditProps extends FieldProps, InputProps {
  value: string | number
  change(value: string): void
}

export function Edit({ value, change, type = 'text', name, group, t, ...input }: EditProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pending = useRef<{ text: string; message: string } | null>(null)
  const composing = useRef(false)
  const commit = useRef(change)
  commit.current = change
  const hint = useId()

  function stopTimer() {
    if (timer.current !== undefined) clearTimeout(timer.current)
    timer.current = undefined
  }
  function flush() {
    stopTimer()
    const entry = pending.current
    if (!entry || entry.message || composing.current) return
    pending.current = null
    commit.current(entry.text)
    setDraft(null)
  }
  useEffect(() => () => {
    stopTimer()
    const entry = pending.current
    pending.current = null
    if (entry && !entry.message && !composing.current) commit.current(entry.text)
  }, [])

  function edit(element: HTMLInputElement) {
    stopTimer()
    const text = element.value
    // A bad numeric edit can have an empty DOM value. Keep the saved number until it is valid.
    const message = element.validity.valid ? '' : element.validationMessage
    pending.current = { text, message }
    setDraft(text)
    setInvalid(message)
    if (type !== 'password' && !message && !composing.current) timer.current = setTimeout(flush, 600)
  }

  let feedback: ReactNode = <Feedback name={name} group={group} t={t} />
  if (invalid) feedback = <div id={hint} role="alert" className={css.error}>{t('notSaved')} · {invalid}</div>
  else if (draft !== null) feedback = <div id={hint} role="status" className={css.muted}>{t(type === 'password' ? 'keyEditing' : 'editing')}</div>

  return (
    <div className={css.control}>
      <label className={css.field}>
        {t(name)}
        <input
          {...input}
          className={css.controlInput}
          type={type}
          required={input.required ?? type === 'number'}
          value={draft ?? value}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={draft !== null ? hint : undefined}
          onChange={event => edit(event.currentTarget)}
          onBlur={flush}
          onCompositionStart={() => { composing.current = true; stopTimer() }}
          onCompositionEnd={event => { composing.current = false; edit(event.currentTarget) }}
          onKeyDown={event => {
            if (event.key === 'Enter' && !composing.current && !event.nativeEvent.isComposing) {
              event.preventDefault()
              flush()
            }
          }}
        />
      </label>
      {feedback}
    </div>
  )
}
