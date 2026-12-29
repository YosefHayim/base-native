import { useContext } from 'react'
import { StyleSheet, View } from 'react-native'
import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import {
  Button,
  type ButtonProps,
  useButtonPlate,
  usePressMovement,
} from './button'
import { joinableControls, SharedButtonJoint } from './button-joint'
import { ButtonUnreadCount } from './button-unread-count'
import {
  englishUnreadCountWords,
  readUnreadLabel,
  type UnreadCountWords,
} from './unread-count-words'

interface CountButtonProps extends ButtonProps {
  // Unread things behind the button. Null and 0 show nothing.
  count?: number | null
  // Something new, when there is no count.
  hasDot?: boolean
  words?: SomeWords<UnreadCountWords>
}

// A button with a number or a dot at its corner. A new number leaves the button
// as a drop.
export function CountButton({
  count = null,
  hasDot = false,
  words: passedWords,
  style,
  accessibilityLabel,
  ...button
}: CountButtonProps) {
  const { label, variant = 'primary' } = button
  const design = useDesign()
  const plate = useButtonPlate(button)
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const isStill = usePressMovement(button) == null
  const isJoined = useContext(SharedButtonJoint) != null
  const { outlineColor } = StyleSheet.flatten(style) ?? {}

  // A drop of a white or an empty plate couldn't be seen beside the button.
  function pickDropColor(): string | null {
    if (isStill) {
      return null
    }

    if (variant == 'primary' || variant == 'destructive') {
      return plate.color
    }

    return design.destructive
  }

  return (
    <View style={style}>
      {/* Before the button, so a drop on its way hides no words. */}
      <ButtonUnreadCount
        count={count}
        dropColor={pickDropColor()}
        hasBarePlate={plate.hasPlate == false || isJoined}
        hasDot={hasDot}
      />
      <Button
        {...button}
        accessibilityLabel={
          readUnreadLabel({
            label: accessibilityLabel ?? label,
            count,
            hasDot,
            describeUnread: words.unread,
          }) ?? accessibilityLabel
        }
        style={outlineColor != null && { outlineColor }}
      />
    </View>
  )
}

joinableControls.add(CountButton)
