import { useState } from 'react'
import { ConfirmSlider } from 'touchmade/confirm-slider'

export function ConfirmSliderPiece() {
  const [isConfirmed, setIsConfirmed] = useState(false)

  function handleConfirm() {
    setIsConfirmed(true)
  }

  return (
    <ConfirmSlider
      confirmed={isConfirmed}
      confirmedLabel="Booked"
      label="Slide to book"
      onConfirm={handleConfirm}
    />
  )
}
