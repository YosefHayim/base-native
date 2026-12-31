// The workings of the conversation's top bar: what the line under the name says.
// How it looks is in conversation-bar.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import { useRightToLeft } from '../../hooks/use-right-to-left'
import type { IconName } from '../../icons/icon/icon'
import type { AvatarDrawingFamily, Presence } from '../../people/avatar/avatar'
import type { DrawnPerson } from '../../people/people-description'
import {
  type ConversationWords,
  useConversationWords,
} from '../conversation-screen/words'

export interface ConversationPerson {
  // The person, or the name of the group.
  name: string
  // Under the name, such as Online or 4 people.
  line?: string | undefined
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  presence?: Presence | undefined
}

export interface ConversationBarProps {
  person: ConversationPerson
  group?: boolean
  offline?: boolean
  typingNames?: readonly string[]
  words?: Partial<ConversationWords> | undefined
  onBack?: (() => void) | undefined
  onOpenPerson?: (() => void) | undefined
  onCall?: (() => void) | undefined
  onVideoCall?: (() => void) | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  style?: StyleProp<ViewStyle>
}

export function useConversationBar({
  person,
  group: isGroup = false,
  offline: isOffline = false,
  typingNames = [],
  words: passedWords,
}: ConversationBarProps) {
  const words = useConversationWords(passedWords)
  const isRightToLeft = useRightToLeft()
  let { line, presence } = person
  let drawing: AvatarDrawingFamily = 'people'
  let backArrow: IconName = 'chevron-left'

  if (typingNames.length > 0) {
    line = words.typing(typingNames)
  }

  // Nobody knows who is online without a connection.
  if (isOffline && presence != null) {
    line = undefined
    presence = undefined
  }

  if (isGroup) {
    drawing = 'forms'
  }

  if (isRightToLeft) {
    backArrow = 'chevron-right'
  }

  return { words, line, presence, drawing, backArrow }
}
