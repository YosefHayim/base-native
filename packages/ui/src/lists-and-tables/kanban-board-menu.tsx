import { Pressable, StyleSheet } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Icon } from '../icons/icon'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
} from '../overlays/action-sheet'
import type { CardSpot } from './kanban-board-rules'

export interface CardMoveChoice {
  name: string
  label: string
  spot: CardSpot
}

interface KanbanMoveButtonProps {
  label: string
  onPress: () => void
}

interface KanbanMoveSheetProps {
  title: string
  choices: readonly CardMoveChoice[]
  cancelLabel: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onChoose: (spot: CardSpot) => void
}

// For everyone who can't or doesn't want to drag.
export function KanbanMoveButton({ label, onPress }: KanbanMoveButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.button}
    >
      <Icon
        color={design.mutedForeground}
        height={16}
        name="ellipsis"
        width={16}
      />
    </Pressable>
  )
}

export function KanbanMoveSheet({
  title,
  choices,
  cancelLabel,
  open,
  onOpenChange,
  onChoose,
}: KanbanMoveSheetProps) {
  return (
    <ActionSheet entrance="none" onOpenChange={onOpenChange} open={open}>
      <ActionSheetPanel>
        <ActionSheetGroup title={title}>
          {choices.map(function drawChoice({ name, label, spot }) {
            return (
              <ActionSheetChoice
                key={name}
                label={label}
                onPress={function chooseSpot() {
                  onChoose(spot)
                }}
              />
            )
          })}
        </ActionSheetGroup>

        <ActionSheetCancel label={cancelLabel} />
      </ActionSheetPanel>
    </ActionSheet>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
  })

  return styles
}

prepareStyles(createStyles)
