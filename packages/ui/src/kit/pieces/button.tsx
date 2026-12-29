import { useState } from 'react'
import { Button } from 'touchmade/button'

export function ButtonPiece() {
  const [pressCount, setPressCount] = useState(0)

  function handlePress() {
    setPressCount(pressCount + 1)
  }

  return (
    <Button count={pressCount} label="Go on" size="lg" onPress={handlePress} />
  )
}
