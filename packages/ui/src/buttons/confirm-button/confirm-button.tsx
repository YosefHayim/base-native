import { StyleSheet } from 'react-native'

import { useDesign } from '../../design/touchmade'
import {
  readButtonHeight,
  useButtonPlate,
  usePressMovement,
} from '../button/button'
import { joinableControls } from '../button/joint'
import { StatusButton } from '../status-button/status-button'
import {
  ConfirmAnswers,
  ConfirmButtonBox,
  type ConfirmButtonProps,
  useConfirmButton,
  WaitingButton,
} from './parts'

export type { ConfirmButtonWords } from './words'

// A button that asks once more before it runs. A yes nearly always starts some
// work, so it stands on StatusButton and can show how that goes.
export function ConfirmButton(settings: ConfirmButtonProps) {
  const design = useDesign()
  const plate = useButtonPlate(settings)
  const isStill = usePressMovement(settings) == null
  const confirm = useConfirmButton(settings, { plate, isStill })

  function pickYesColors() {
    if (settings.variant == 'destructive') {
      return { plate: design.destructive, ink: design.destructiveForeground }
    }

    return { plate: design.primary, ink: design.primaryForeground }
  }

  return (
    <ConfirmButtonBox
      confirm={confirm}
      overNeighborsStyle={styles.aboveNeighbors}
    >
      <WaitingButton confirm={confirm} apartStyle={styles.unseen}>
        <StatusButton {...confirm.buttonProps} />
      </WaitingButton>
      <ConfirmAnswers
        confirm={confirm}
        yesColors={pickYesColors()}
        bodiesStyle={styles.whole}
        answerStyle={styles.answer}
      />
    </ConfirmButtonBox>
  )
}

const styles = StyleSheet.create({
  aboveNeighbors: {
    zIndex: 1,
  },
  unseen: {
    opacity: 0,
  },
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  answer: {
    position: 'absolute',
    top: 0,
  },
})

joinableControls.set(ConfirmButton, readButtonHeight)
