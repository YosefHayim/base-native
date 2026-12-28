import type { CSSProperties } from 'react'
import { design } from 'touchmade/design'

import en from '../en.json'
import { docsColors } from './docs-colors'

const MESSAGE_ID = 'lost-scripts'
const LOADED_AGAIN_KEY = 'touchmade-loaded-again'

// Runs inside the built page before its scripts. Without one of them the app
// can't start and would empty the page, so it stays the one of the build. The
// page loads once more by itself, and the second time it says what is wrong.
// Only the scripts that the build wrote into the page have the word "defer".
export const watchScriptsEarly = `
{
  const memoryKey = '${LOADED_AGAIN_KEY}:' + location.pathname
  let isScriptLost = false
  let isLeaving = false

  function wasLoadedAgain() {
    try {
      return sessionStorage.getItem(memoryKey) == 'yes'
    } catch {
      return true
    }
  }

  function rememberLoadingAgain(answer) {
    try {
      sessionStorage.setItem(memoryKey, answer)

      return true
    } catch {
      return false
    }
  }

  function showMessage() {
    const message = document.getElementById('${MESSAGE_ID}')

    message.hidden = false
    message.querySelector('button').addEventListener('click', function tryAgain() {
      location.reload()
    })
  }

  // Firefox gives up the scripts that are still on their way, and loading again
  // would keep the visitor here.
  window.addEventListener('beforeunload', function noticeLeaving() {
    isLeaving = true
  })

  window.addEventListener('error', function noticeLostScript(event) {
    const isOwnScript = event.target instanceof HTMLScriptElement && event.target.defer

    if (isLeaving || isScriptLost || isOwnScript == false) {
      return
    }

    isScriptLost = true
    // The last script starts the app with this.
    window.__r = function neverStart() {}

    if (navigator.onLine && wasLoadedAgain() == false && rememberLoadingAgain('yes')) {
      location.reload()

      return
    }

    showMessage()
  }, { capture: true })

  window.addEventListener('load', function forgetLoadingAgain() {
    if (isScriptLost == false && wasLoadedAgain()) {
      rememberLoadingAgain('no')
    }
  })
}
`

// The kit isn't there when somebody reads this.
export function LostScriptsMessage() {
  return (
    <div hidden id={MESSAGE_ID} style={looks.place}>
      <div role="alert" style={looks.message}>
        {en.pageLost}
        <button style={looks.button} type="button">
          {en.pageTryAgain}
        </button>
      </div>
    </div>
  )
}

const looks: Record<'place' | 'message' | 'button', CSSProperties> = {
  place: {
    position: 'fixed',
    zIndex: 100,
    insetInline: 16,
    bottom: 24,
  },
  message: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    width: 'fit-content',
    maxWidth: 460,
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: '12px 12px 12px 20px',
    border: `1px solid ${docsColors.hairline}`,
    borderRadius: 20,
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
    color: design.foreground,
    font: '14px/20px system-ui, sans-serif',
  },
  button: {
    flex: 'none',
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
