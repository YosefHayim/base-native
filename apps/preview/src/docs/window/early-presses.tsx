import { PageMessage } from '@/docs/shell/page-message'
import en from '@/en.json'

const MESSAGE_ID = 'copy-again'
const MESSAGE_MILLISECONDS = 8000

// Runs inside the built page before its scripts. The page can be read long before
// it answers, so a press on a button is kept and repeated once the button works.
// A link works by itself. Somebody who presses the same button again because
// nothing happens only wants it once.
export const keepPressesEarly = `
{
  const buttons = 'button,[role=button],[role=tab],[role=radio],[role=switch],[role=checkbox]'
  const waitingButtons = new Set()

  // React leaves its marks on every element that it looks after.
  function isAwake(button) {
    return Object.keys(button).some(function isMarkOfReact(name) {
      return name.startsWith('__react')
    })
  }

  function hideMessage() {
    // The end of the page may still be on its way.
    document.getElementById('${MESSAGE_ID}')?.setAttribute('hidden', '')
  }

  function askToPressAgain() {
    document.getElementById('${MESSAGE_ID}').removeAttribute('hidden')
    setTimeout(hideMessage, ${MESSAGE_MILLISECONDS})
  }

  // A browser only copies within a few seconds of a real press. When it is too
  // late for that, the page asks for another one.
  function pressAgain(button) {
    const { clipboard } = navigator

    if (clipboard == null) {
      button.click()

      return
    }

    for (const wayToCopy of ['writeText', 'write']) {
      clipboard[wayToCopy] = async function copyOrAsk(copied) {
        try {
          await Clipboard.prototype[wayToCopy].call(clipboard, copied)
        } catch (error) {
          askToPressAgain()

          throw error
        }
      }
    }

    button.click()
    delete clipboard.writeText
    delete clipboard.write
  }

  function repeatOnceAwake(button) {
    if (button.isConnected == false) {
      waitingButtons.delete(button)

      return
    }

    if (isAwake(button)) {
      waitingButtons.delete(button)
      pressAgain(button)

      return
    }

    requestAnimationFrame(function lookAgain() {
      repeatOnceAwake(button)
    })
  }

  function keepPress(button) {
    if (button == null || isAwake(button) || waitingButtons.has(button)) {
      return
    }

    waitingButtons.add(button)
    repeatOnceAwake(button)
  }

  document.addEventListener('click', function keepClick(event) {
    if (event.isTrusted) {
      hideMessage()
    }

    keepPress(event.target.closest(buttons))
  }, { capture: true })

  // The browser turns these keys into a click only on a button of its own.
  document.addEventListener('keydown', function keepKey(event) {
    const button = event.target
    const isPressKey = event.key == 'Enter' || event.key == ' '
    const isOurButton = button.localName != 'button' && button.matches(buttons)

    if (isPressKey && isOurButton && isAwake(button) == false) {
      // Space would scroll the page.
      event.preventDefault()
      keepPress(button)
    }
  }, { capture: true })
}
`

export function CopyAgainMessage() {
  return <PageMessage id={MESSAGE_ID}>{en.copyAgain}</PageMessage>
}
