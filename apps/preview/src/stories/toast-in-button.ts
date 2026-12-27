// Whether some part of the toast is where its button is.
export function isToastInButton(button: Element) {
  const buttonFrame = button.getBoundingClientRect()
  const parts = Array.from(document.querySelectorAll('[role=alert] *'))

  return parts.some(function isPartInButton(part) {
    const { top, left, width, height } = part.getBoundingClientRect()
    const middleDown = top + height / 2
    const middleAcross = left + width / 2

    return (
      width > 0 &&
      middleDown > buttonFrame.top &&
      middleDown < buttonFrame.bottom &&
      middleAcross > buttonFrame.left &&
      middleAcross < buttonFrame.right
    )
  })
}
