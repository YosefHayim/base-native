import type { CSSProperties } from 'react'
import { design } from 'touchmade/design'

import en from '../en.json'
import { PageMessage } from './page-message'

const MESSAGE_ID = 'lost-scripts'
const PLACE_KEY = 'touchmade-place-before-loading-again'

// Runs inside the built page before its scripts. Without one of them the app
// can't start and would empty the page, so it stays the one of the build. The
// page loads once more by itself, and the second time it says what is wrong.
// Only the scripts that the build wrote into the page have the word "defer".
export const watchScriptsEarly = `
{
  const placeKey = '${PLACE_KEY}:' + location.pathname
  const placeBefore = readPlaceBefore()
  let isScriptLost = false
  let isLeaving = false

  function readPlaceBefore() {
    try {
      return sessionStorage.getItem(placeKey)
    } catch {
      return null
    }
  }

  function findScroller() {
    return document.querySelector('[role=main]') || document.documentElement
  }

  // False when the browser forbids to remember. Then the page can't know that it
  // was loaded again, and would never stop.
  function rememberPlace() {
    try {
      sessionStorage.setItem(placeKey, findScroller().scrollTop)

      return true
    } catch {
      return false
    }
  }

  // The last script starts the app with this name, and the first one brings it.
  // It may come after the loss, so nothing can take this place anymore.
  function neverStartApp() {
    Object.defineProperty(window, '__r', {
      get() {
        return function neverStart() {}
      },
      set() {},
    })
  }

  function showMessage() {
    const message = document.getElementById('${MESSAGE_ID}')

    message.hidden = false
    message.querySelector('button').addEventListener('click', function tryAgain() {
      rememberPlace()
      location.reload()
    })
  }

  // Firefox gives up the scripts that are still on their way, and loading again
  // would keep the visitor here. "pagehide" comes too late for that.
  function noticeLeaving() {
    isLeaving = true
  }

  window.addEventListener('beforeunload', noticeLeaving)

  window.addEventListener('error', function noticeLostScript(event) {
    const isOwnScript = event.target instanceof HTMLScriptElement && event.target.defer

    if (isLeaving || isScriptLost || isOwnScript == false) {
      return
    }

    isScriptLost = true
    neverStartApp()

    if (navigator.onLine && placeBefore == null && rememberPlace()) {
      location.reload()

      return
    }

    showMessage()
  }, { capture: true })

  document.addEventListener('readystatechange', function goBackToPlace() {
    if (placeBefore != null) {
      findScroller().scrollTop = Number(placeBefore)
    }
  }, { once: true })

  window.addEventListener('load', function endWatch() {
    // Firefox may not keep a page with this listener for the way back.
    window.removeEventListener('beforeunload', noticeLeaving)

    if (isScriptLost == false && placeBefore != null) {
      sessionStorage.removeItem(placeKey)
    }
  })
}
`

// The kit isn't there when somebody reads this.
export function LostScriptsMessage() {
  return (
    <PageMessage id={MESSAGE_ID}>
      {en.pageLost}
      <button style={looks.button} type="button">
        {en.pageTryAgain}
      </button>
    </PageMessage>
  )
}

const looks: Record<'button', CSSProperties> = {
  button: {
    flex: 'none',
    marginInlineEnd: -8,
    minHeight: 36,
    paddingInline: 14,
    border: 0,
    borderRadius: 10,
    backgroundColor: design.primary,
    color: design.primaryForeground,
    font: '600 14px/20px system-ui, sans-serif',
    cursor: 'pointer',
  },
}
