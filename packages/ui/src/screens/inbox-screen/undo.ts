// The way back after archiving: which conversation just left, and for how long.
import { useCallback, useEffect, useState } from 'react'

import type { InboxConversation } from '../inbox-conversations'

const UNDO_MILLISECONDS = 6000

interface ArchiveUndoSettings {
  conversations: readonly InboxConversation[]
  onArchive: ((conversationId: string) => void) | undefined
  onUndoArchive: ((conversationId: string) => void) | undefined
}

export function useArchiveUndo({
  conversations,
  onArchive,
  onUndoArchive,
}: ArchiveUndoSettings) {
  const [archivedConversation, setArchivedConversation] =
    useState<InboxConversation | null>(null)

  useEffect(
    function forgetArchived() {
      if (archivedConversation == null) {
        return
      }

      const forgetting = setTimeout(function hideUndo() {
        setArchivedConversation(null)
      }, UNDO_MILLISECONDS)

      return function keepUndo() {
        clearTimeout(forgetting)
      }
    },
    [archivedConversation],
  )

  const archive = useCallback(
    function archive(conversationId: string) {
      const conversation = conversations.find(function isChosen({ id }) {
        return id == conversationId
      })

      setArchivedConversation(conversation ?? null)
      onArchive?.(conversationId)
    },
    [conversations, onArchive],
  )

  function undoArchive() {
    if (archivedConversation != null) {
      onUndoArchive?.(archivedConversation.id)
    }

    setArchivedConversation(null)
  }

  // Only what really left the list was archived, and only with a way back.
  let undoableConversation: InboxConversation | null = null

  if (
    archivedConversation != null &&
    onUndoArchive != null &&
    conversations.every(function isAnother({ id }) {
      return id != archivedConversation.id
    })
  ) {
    undoableConversation = archivedConversation
  }

  return {
    archive: onArchive && archive,
    undoArchive,
    undoableConversation,
  }
}
