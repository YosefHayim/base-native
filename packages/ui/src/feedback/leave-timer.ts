export interface LeaveTimer {
  pause: () => void
  resume: () => void
  // Answers how much of its time was left.
  stop: () => number
}

export function startLeaveTimer(
  milliseconds: number,
  leave: () => void,
): LeaveTimer {
  let millisecondsLeft = milliseconds
  let startedAt = Date.now()
  let runningTimer: ReturnType<typeof setTimeout> | null = setTimeout(
    leave,
    milliseconds,
  )

  function pause() {
    if (runningTimer == null) {
      return
    }

    clearTimeout(runningTimer)
    runningTimer = null
    millisecondsLeft -= Date.now() - startedAt
  }

  function resume() {
    if (runningTimer != null) {
      return
    }

    startedAt = Date.now()
    runningTimer = setTimeout(leave, millisecondsLeft)
  }

  function stop() {
    pause()

    return millisecondsLeft
  }

  return { pause, resume, stop }
}
