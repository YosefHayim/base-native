import { type ReactNode, type RefObject, useState } from 'react'

import {
  type ChatFile,
  ChatInput,
  type ChatInputInstance,
} from '../chat/chat-input'
import type { ConversationWords } from './conversation-screen-words'

export interface FieldDraft {
  text: string
  onChangeText: (text: string) => void
}

export type ShowFieldActions = (draft: FieldDraft) => ReactNode

interface DraftFieldProps {
  input: RefObject<ChatInputInstance | null>
  defaultDraft: string
  onDraftChange: ((draft: string) => void) | undefined
  files: readonly ChatFile[]
  words: ConversationWords
  onSend: (text: string) => void
  onAttach: (() => void) | undefined
  onRemoveFile: ((fileId: string) => void) | undefined
  showFieldActions: ShowFieldActions | undefined
}

// Holds the draft itself, so a letter draws this field and not the messages.
export function DraftField({
  input,
  defaultDraft,
  onDraftChange,
  files,
  words,
  onSend,
  onAttach,
  onRemoveFile,
  showFieldActions,
}: DraftFieldProps): ReactNode {
  const [draft, setDraft] = useState(defaultDraft)

  function changeDraft(nextDraft: string) {
    setDraft(nextDraft)
    onDraftChange?.(nextDraft)
  }

  return (
    <ChatInput
      words={{
        attachFile: words.attach,
        send: words.send,
        removeFile: function writeRemoveFile(fileName: string) {
          return `${words.removeFile} ${fileName}`
        },
      }}
      entrance="none"
      files={files}
      label={words.message}
      placeholder={words.message}
      ref={input}
      value={draft}
      onChangeText={changeDraft}
      onSend={onSend}
      {...(showFieldActions != null && {
        actions: showFieldActions({ text: draft, onChangeText: changeDraft }),
      })}
      {...(onAttach != null && { onAttach })}
      {...(onRemoveFile != null && { onRemove: onRemoveFile })}
    />
  )
}
