import { flushSync } from 'react-dom'

interface PageChange {
  // A color runs out of the point that was pressed, light and dark change from
  // the edge between the rows.
  kind: 'color' | 'light'
  x: number
  y: number
  apply: () => void
}

let lastTransition: ViewTransition | null = null

// Shows the page in its new design over the old one, from one place outwards.
// A browser that can't do that changes at once.
export function runOverPage({ kind, x, y, apply }: PageChange) {
  if (document.startViewTransition == null) {
    apply()
    return
  }

  const root = document.documentElement

  lastTransition?.skipTransition()
  root.dataset['change'] = kind
  root.style.setProperty('--change-x', `${x}px`)
  root.style.setProperty('--change-y', `${y}px`)

  const transition = document.startViewTransition(function changePage() {
    flushSync(apply)
  })

  lastTransition = transition

  // A second change ends the first one early, which is no problem.
  transition.ready.catch(function ignoreSkipped() {})
  transition.finished.finally(function forgetChange() {
    if (lastTransition == transition) {
      lastTransition = null
      delete root.dataset['change']
    }
  })
}
