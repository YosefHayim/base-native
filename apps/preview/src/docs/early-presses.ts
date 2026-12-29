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

  function repeatOnceAwake(button) {
    if (button.isConnected == false) {
      waitingButtons.delete(button)

      return
    }

    if (isAwake(button)) {
      waitingButtons.delete(button)
      button.click()

      return
    }

    requestAnimationFrame(function lookAgain() {
      repeatOnceAwake(button)
    })
  }

  document.addEventListener('click', function keepPress(event) {
    const button = event.target.closest(buttons)

    if (button == null || isAwake(button) || waitingButtons.has(button)) {
      return
    }

    waitingButtons.add(button)
    repeatOnceAwake(button)
  }, { capture: true })
}
`
