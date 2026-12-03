import { TIMER_LIMITS } from '../domain/validation.js'

const MAX_TIMER_SECONDS = TIMER_LIMITS.workSeconds.max

export interface TimerSnapshot {
  elapsedSeconds: number
  totalSeconds: number
  remainingSeconds: number
  isComplete: boolean
}

export interface TimerState {
  startedAt: DOMHighResTimeStamp
  baseDurationSeconds: number
  addedSeconds: number
}

export const getTimerSnapshot = (
  timer: TimerState,
  now: DOMHighResTimeStamp,
): TimerSnapshot => {
  const elapsedSeconds = Math.max(0, (now - timer.startedAt) / 1000)
  const totalSeconds = timer.baseDurationSeconds + timer.addedSeconds
  const rawRemaining = Math.max(0, totalSeconds - elapsedSeconds)
  const remainingSeconds = Math.ceil(rawRemaining)

  return {
    elapsedSeconds,
    totalSeconds,
    remainingSeconds,
    isComplete: rawRemaining <= 0,
  }
}

export const getCappedAddedSeconds = (
  baseDurationSeconds: number,
  addedSeconds: number,
  extensionSeconds: number,
) => {
  const maxAddedSeconds = Math.max(0, MAX_TIMER_SECONDS - baseDurationSeconds)
  return Math.min(maxAddedSeconds, addedSeconds + extensionSeconds)
}
