import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, type ButtonVariant } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider, useDesign } from 'touchmade/design-provider'

import { Ink } from '../../../../../packages/ui/src/buttons/press-movements/ink'
import { Jelly } from '../../../../../packages/ui/src/buttons/press-movements/jelly'
import { Key } from '../../../../../packages/ui/src/buttons/press-movements/key'
import { Magnet } from '../../../../../packages/ui/src/buttons/press-movements/magnet'

export const TURN_ON_AGAIN = 'Turn on again'

// Without a movement of its own, a button moves like a liquid.
const MOVEMENTS = [
  { name: 'Liquid', movement: undefined },
  { name: 'Jelly', movement: Jelly },
  { name: 'Key', movement: Key },
  { name: 'Ink', movement: Ink },
  { name: 'Magnet', movement: Magnet },
  { name: 'Still', movement: null },
]

const VARIANTS: ButtonVariant[] = [
  'primary',
  'destructive',
  'outline',
  'secondary',
  'ghost',
  'link',
]

const VARIANTS_WITH_A_COLORED_PLATE: ButtonVariant[] = [
  'primary',
  'destructive',
]

interface ListedButton {
  label: string
  movement: (typeof MOVEMENTS)[number]['movement']
  variant: ButtonVariant
  // Its color runs out of the plate, right through the middle of the words.
  isDraining: boolean
}

export const listedButtons = MOVEMENTS.flatMap(function listOfMovement({
  name,
  movement,
}) {
  return VARIANTS.map(function describeButton(variant): ListedButton {
    return {
      label: `${name} ${variant}`,
      movement,
      variant,
      isDraining:
        name == 'Liquid' && VARIANTS_WITH_A_COLORED_PLATE.includes(variant),
    }
  })
})

interface ButtonsThatTurnOffProps {
  colorMode: 'light' | 'dark'
  speed: 'normal' | 'off'
}

export function ButtonsThatTurnOff({
  colorMode,
  speed,
}: ButtonsThatTurnOffProps) {
  const design = createDesign({ motion: { speed } })

  return (
    <DesignProvider colorMode={colorMode} design={design}>
      <AllButtons />
    </DesignProvider>
  )
}

function AllButtons() {
  const { background } = useDesign()
  const [isOnAgain, setIsOnAgain] = useState(false)

  function turnOnAgain() {
    setIsOnAgain(true)
  }

  return (
    <View style={[styles.page, { backgroundColor: background }]}>
      <Button entrance="none" label={TURN_ON_AGAIN} onPress={turnOnAgain} />
      {listedButtons.map(function showButton({ label, movement, variant }) {
        return (
          <ButtonThatTurnsOff
            isOnAgain={isOnAgain}
            key={label}
            label={label}
            movement={movement}
            variant={variant}
          />
        )
      })}
    </View>
  )
}

interface ButtonThatTurnsOffProps
  extends Pick<ListedButton, 'label' | 'movement' | 'variant'> {
  isOnAgain: boolean
}

// Like Send, which has nothing to send after a press.
function ButtonThatTurnsOff({ isOnAgain, ...button }: ButtonThatTurnsOffProps) {
  const [wasPressed, setWasPressed] = useState(false)

  function turnOff() {
    setWasPressed(true)
  }

  return (
    <Button
      {...button}
      disabled={wasPressed && isOnAgain == false}
      entrance="none"
      onPress={turnOff}
    />
  )
}

const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    padding: 16,
    maxWidth: 1100,
  },
})
