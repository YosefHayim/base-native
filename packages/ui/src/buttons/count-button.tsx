import { useContext } from 'react'
import type { SomeWords } from '../design/language'
import { useDesign } from '../design/touchmade'
import { useWords } from '../hooks/use-words'
import {
  Button,
  type ButtonProps,
  readButtonHeight,
  useButtonPlate,
  usePressMovement,
} from './button/button'
import { joinableControls, SharedButtonJoint } from './button/joint'
import { ButtonUnreadCount } from './button/unread-count'
import {
  englishUnreadCountWords,
  readUnreadLabel,
  type UnreadCountWords,
} from './unread-count/words'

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
  accessibilityLabel,
  ...button
}: CountButtonProps) {
  const { label, variant = 'primary' } = button
  const design = useDesign()
  const plate = useButtonPlate(button)
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const isStill = usePressMovement(button) == null
  const isJoined = useContext(SharedButtonJoint) != null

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

  const spokenLabel = readUnreadLabel({
    label: accessibilityLabel ?? label,
    count,
    hasDot,
    describeUnread: words.unread,
  })

  return (
    <Button
      {...button}
      accessibilityLabel={spokenLabel ?? accessibilityLabel}
      mark={
        <ButtonUnreadCount
          count={count}
          dropColor={pickDropColor()}
          hasBarePlate={plate.hasPlate == false || isJoined}
          hasDot={hasDot}
        />
      }
    />
  )
}

joinableControls.set(CountButton, readButtonHeight)
