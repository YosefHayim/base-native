import type { ReactNode, RefObject } from 'react'

import { type PressedButton, pressedButton } from '../../buttons/pressed-button'

export type ToastVariant =
  | 'default'
  | 'quiet'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'loading'

interface ToastOptions {
  // The id of a toast that is on the screen changes that one.
  id?: string
  description?: string
  variant?: ToastVariant
  // In place of the icon, such as a photo or a person.
  picture?: ReactNode
  actionLabel?: string
  onActionPress?: () => void
  progressPortion?: number
  progressLabel?: string
  // Null keeps it until someone or the app dismisses it.
  duration?: number | null
  toasterId?: string
  // What the toast comes out of: a ref, or what toast.button() returned in the
  // press. Left out it is the Button that was pressed a moment ago, and null is
  // none.
  from?: ToastSource | null
}

// Each caller has its own variant, such as toast.success.
type ToastNote = Omit<ToastOptions, 'variant'>

export type ToastSource = PressedButton | RefObject<unknown>

// A window that opens draws its toasts anew. This is what a toast keeps then.
export interface ToastMemory {
  hasArrived: boolean
  // Null until its time has run for a while.
  millisecondsLeft: number | null
  // What an iPhone has already read out.
  saidWords: string
}

export interface ShownToast extends Omit<ToastOptions, 'from'> {
  memory: ToastMemory
  id: string
  title: string
  variant: ToastVariant
  button: PressedButton | null
  // Counts how often this toast was changed, so its time starts again.
  round: number
  isLeaving: boolean
}

interface ToastTaskWords<Answer> {
  loading: string
  success: string | ((answer: Answer) => string)
  error: string | ((problem: unknown) => string)
  // With it a failed toast has a button that starts the task again.
  retryLabel?: string
}

interface ToastCaller {
  (title: string, options?: ToastOptions): string
  success(title: string, note?: ToastNote): string
  info(title: string, note?: ToastNote): string
  warning(title: string, note?: ToastNote): string
  error(title: string, note?: ToastNote): string
  destructive(title: string, note?: ToastNote): string
  loading(title: string, note?: ToastNote): string
  promise<Answer>(
    task: () => Promise<Answer>,
    words: ToastTaskWords<Answer>,
    note?: TaskNote,
  ): string
  dismiss(id?: string): void
  // The Button that is pressed right now. Keep it, and a toast that comes much
  // later can still come out of it.
  button(): PressedButton | null
}

type TaskNote = Pick<ToastOptions, 'id' | 'toasterId' | 'from'>

interface MountedToaster {
  key: string
  toasterId: string | undefined
}

interface StayChoice {
  variant: ToastVariant
  duration: number | null | undefined
  usualDuration: number
}

let shownToasts: readonly ShownToast[] = []
let mountedToasters: readonly MountedToaster[] = []
let toastCount = 0

const listeners = new Set<() => void>()

function tellListeners() {
  for (const listener of listeners) {
    listener()
  }
}

function changeToasts(nextToasts: readonly ShownToast[]) {
  shownToasts = nextToasts
  tellListeners()
}

function showToast(title: string, options: ToastOptions = {}): string {
  const { from, ...shownOptions } = options
  const { id = createToastId(), variant = 'default' } = options
  const shownBefore = shownToasts.find(function hasSameId(shownToast) {
    return shownToast.id == id
  })

  const nextToast: ShownToast = {
    ...shownOptions,
    id,
    title,
    variant,
    button: readButton(from),
    round: 0,
    isLeaving: false,
    memory: { hasArrived: false, millisecondsLeft: null, saidWords: '' },
  }

  if (shownBefore == null) {
    changeToasts([...shownToasts, nextToast])
    return id
  }

  nextToast.round = shownBefore.round + 1
  // It gets its whole time again, but it is on the screen already.
  nextToast.memory = { ...shownBefore.memory, millisecondsLeft: null }

  // It is there already, so it still belongs to the button it came out of.
  if (from === undefined) {
    nextToast.button = shownBefore.button
  }

  const changedToasts = shownToasts.map(function changeSameToast(shownToast) {
    if (shownToast.id == id) {
      return nextToast
    }

    return shownToast
  })

  changeToasts(changedToasts)

  return id
}

// The app's own button only has a place. Its drop looks like the toast.
const OWN_BUTTON_RADIUS = 12

function readButton(from: ToastSource | null | undefined) {
  // Null is a choice too. Only a missing one is left to the last press.
  if (from === undefined) {
    return pressedButton.read()
  }

  if (from != null && 'current' in from) {
    return { node: from.current, color: null, radius: OWN_BUTTON_RADIUS }
  }

  return from
}

function createToastId(): string {
  toastCount += 1

  return `toast-${toastCount}`
}

// Without an id every toast leaves. One that is on the screen leaves with a
// movement, and the toaster removes it once that is over.
function dismissToast(id?: string) {
  function isDismissed(shownToast: ShownToast) {
    return id == null || shownToast.id == id
  }

  const toastsOnScreen = shownToasts.filter(function isStillSeen(shownToast) {
    return isDismissed(shownToast) == false || hasToaster(shownToast.toasterId)
  })

  const leavingToasts = toastsOnScreen.map(function markLeaving(shownToast) {
    if (isDismissed(shownToast)) {
      return { ...shownToast, isLeaving: true }
    }

    return shownToast
  })

  changeToasts(leavingToasts)
}

function hasToaster(toasterId: string | undefined): boolean {
  return mountedToasters.some(function showsToast(toaster) {
    return toaster.toasterId == toasterId
  })
}

export const toastShelf = {
  subscribe(listener: () => void) {
    listeners.add(listener)

    return function unsubscribe() {
      listeners.delete(listener)
    }
  },

  readToasts(): readonly ShownToast[] {
    return shownToasts
  },

  removeToast(id: string) {
    const otherToasts = shownToasts.filter(function isOther(shownToast) {
      return shownToast.id != id
    })

    changeToasts(otherToasts)
  },

  // Answers yes once for the same words, and remembers them.
  isNewToHear(memory: ToastMemory, words: string): boolean {
    const isNew = memory.saidWords != words
    memory.saidWords = words

    return isNew
  },

  addToaster(toaster: MountedToaster) {
    mountedToasters = [...mountedToasters, toaster]
    tellListeners()

    return function removeToaster() {
      mountedToasters = mountedToasters.filter(function isOther(mounted) {
        return mounted.key != toaster.key
      })

      tellListeners()
    }
  },

  // A dialog covers the toaster of the page. The one inside the dialog came
  // later, so it shows the toasts until the dialog closes.
  isNewestToaster({ key, toasterId }: MountedToaster): boolean {
    const newestToaster = mountedToasters.findLast(
      function hasSameToasts(mounted) {
        return mounted.toasterId == toasterId
      },
    )

    return newestToaster?.key == key
  },
}

// Waiting has no end that a clock knows, so it stays until it is changed.
export function pickStayMilliseconds({
  variant,
  duration,
  usualDuration,
}: StayChoice): number | null {
  // Null is a choice too: it stays. Only a missing one is left to the toaster.
  if (duration !== undefined) {
    return duration
  }

  if (variant == 'loading') {
    return null
  }

  return usualDuration
}

function createCaller(variant: ToastVariant) {
  return function showVariant(title: string, note?: ToastNote) {
    return showToast(title, { ...note, variant })
  }
}

function showTask<Answer>(
  task: () => Promise<Answer>,
  words: ToastTaskWords<Answer>,
  note?: TaskNote,
): string {
  const id = toast.loading(words.loading, note)

  function startAgain() {
    showTask(task, words, { ...note, id })
  }

  async function showEnd() {
    let answer: Answer

    try {
      answer = await task()
    } catch (problem) {
      toast.error(writeEnd(words.error, problem), {
        ...note,
        id,
        ...(words.retryLabel != null && {
          actionLabel: words.retryLabel,
          onActionPress: startAgain,
        }),
      })
      return
    }

    toast.success(writeEnd(words.success, answer), { ...note, id })
  }

  showEnd()

  return id
}

function writeEnd<End>(words: string | ((end: End) => string), end: End) {
  if (typeof words == 'string') {
    return words
  }

  return words(end)
}

export const toast: ToastCaller = Object.assign(showToast, {
  success: createCaller('success'),
  info: createCaller('info'),
  warning: createCaller('warning'),
  error: createCaller('error'),
  destructive: createCaller('destructive'),
  loading: createCaller('loading'),
  promise: showTask,
  dismiss: dismissToast,
  button: pressedButton.read,
})
