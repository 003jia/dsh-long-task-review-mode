import {readSignals, signalQuestions, type ReviewSignal, type SignalTaskType} from '../reviewer-signals.ts'

/** Secondary inference may fail without discarding the primary score of an observation-only job. */
export async function collectSignals(
  mode: 'observe' | 'gate',
  taskType: SignalTaskType,
  ask: (questions: Record<string, unknown>) => Promise<unknown>,
  warn: (message: string) => void,
): Promise<ReviewSignal[] | undefined> {
  try {
    return readSignals(taskType, await ask(signalQuestions(taskType)))
  } catch (error) {
    if (mode === 'gate') throw error
    warn(`Laya signal observation failed: ${error instanceof Error ? error.message : String(error)}`)
    return undefined
  }
}
