// The workings of the inbox rows: their order, the search and which row stands
// open. How they look is in conversation-rows.tsx.
import { type ReactNode, useCallback, useMemo, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { arrangeInbox, type InboxConversation } from '../inbox-conversations'
import type { InboxWords } from '../inbox-screen/words'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'

export type InboxStatus = 'ready' | 'loading' | 'offline' | 'failed'

export interface ConversationRowsProps {
  // The newest first. The pinned ones move to the top by themselves.
  conversations: readonly InboxConversation[]
  status?: InboxStatus
  search?: string
  unreadOnly?: boolean
  // Scrolls with the rows, over the first one.
  header?: ReactNode
  // Stands where the rows would be when there is none, and when they failed.
  empty?: ReactNode
  // Stands under the last conversation, such as a ListFooter that loads more.
  footer?: ReactNode
  // Inside of a FlyingPictureRoom, the picture of a row flies to the next
  // screen that shows a picture with the id of the conversation.
  flyingPictures?: boolean
  onOpen: (conversationId: string) => void
  onReadChange?: ((conversationId: string, read: boolean) => void) | undefined
  onPinnedChange?:
    | ((conversationId: string, pinned: boolean) => void)
    | undefined
  onArchive?: ((conversationId: string) => void) | undefined
  words?: Partial<InboxWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function useConversationRows({
  conversations,
  status = 'ready',
  search = '',
  unreadOnly: isUnreadOnly = false,
  onArchive,
  insets = NO_INSETS,
}: ConversationRowsProps) {
  const [openRowId, setOpenRowId] = useState<string | null>(null)

  const knownConversations = useMemo(
    function leaveOutWhatNobodyKnows() {
      if (status != 'offline') {
        return conversations
      }

      // Nobody knows who is online or typing without a connection.
      return conversations.map(function quieten(conversation) {
        return { ...conversation, presence: undefined, typingNames: undefined }
      })
    },
    [conversations, status],
  )

  const { pinnedConversations, otherConversations } = arrangeInbox(
    knownConversations,
    { search, isUnreadOnly },
  )
  const shownConversations = [...pinnedConversations, ...otherConversations]
  const isMoment =
    status == 'failed' ||
    (status != 'loading' && shownConversations.length == 0)
  let roomAtTheEnd = 24

  // The button of a moment stands as low as on every other screen.
  if (isMoment) {
    roomAtTheEnd = 16
  }

  const changeOpenRow = useCallback(function changeOpenRow(
    conversationId: string,
    open: boolean,
  ) {
    if (open) {
      setOpenRowId(conversationId)
      return
    }

    setOpenRowId(function closeOwnRow(openId) {
      if (openId == conversationId) {
        return null
      }

      return openId
    })
  }, [])

  const closeRowAndArchive = useCallback(
    function closeRowAndArchive(conversationId: string) {
      setOpenRowId(null)
      onArchive?.(conversationId)
    },
    [onArchive],
  )

  return {
    status,
    search,
    shownConversations,
    openRowId,
    changeOpenRow,
    archive: onArchive && closeRowAndArchive,
    bottomRoom: insets.bottom + roomAtTheEnd,
  }
}
