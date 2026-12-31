import { StyleSheet } from 'react-native'

import {
  Button,
  readButtonHeight,
  useButtonPlate,
  usePressMovement,
} from '../button/button'
import { joinableControls } from '../button/joint'
import {
  StatusButtonBox,
  type StatusButtonProps,
  useStatusButton,
} from './parts'

export type { StatusButtonProps } from './parts'
export type { ButtonStatus } from './places'
export type { StatusButtonWords } from './words'

// A button that says what its press is doing: it works, it is done, or it failed
// and why. It also says why it can't be pressed yet. Its width never changes.
export function StatusButton(settings: StatusButtonProps) {
  const plate = useButtonPlate(settings)
  const movement = usePressMovement(settings)
  const statusButton = useStatusButton(settings, { plate, movement })
  const { outlineColor } = StyleSheet.flatten(settings.style) ?? {}

  return (
    <StatusButtonBox
      statusButton={statusButton}
      noteStyle={styles.aboveNeighbors}
    >
      <Button
        {...statusButton.buttonProps}
        style={outlineColor != null && { outlineColor }}
      />
    </StatusButtonBox>
  )
}

const styles = StyleSheet.create({
  aboveNeighbors: {
    zIndex: 1,
  },
})

joinableControls.set(StatusButton, readButtonHeight)
