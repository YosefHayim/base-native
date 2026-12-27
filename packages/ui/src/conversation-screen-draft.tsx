import { type ReactNode, type RefObject, useState } from 'react'

import { type ChatFile, ChatInput, type ChatInputInstance } from './chat-input'
import type { ConversationWords } from './conversation-screen-words'

interface DraftFieldProps {
  input: RefObject<ChatInputInstance | null>
  defaultDraft: string
  onDraftChange: ((draft: string) => void) | undefined
  files: readonly ChatFile[]
  words: ConversationWords
  onSend: (text: string) => void
  onAttach: (() => void) | undefined
  onRemoveFile: ((fileId: string) => void) | undefined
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
}: DraftFieldProps): ReactNode {
  const [draft, setDraft] = useState(defaultDraft)

  function changeDraft(nextDraft: string) {
    setDraft(nextDraft)
    onDraftChange?.(nextDraft)
  }

  return (
    <ChatInput
      attachLabel={words.attach}
      entrance="none"
      files={files}
      label={words.message}
      placeholder={words.message}
      ref={input}
      removeLabel={words.removeFile}
      sendLabel={words.send}
      value={draft}
      onChangeText={changeDraft}
      onSend={onSend}
      {...(onAttach != null && { onAttach })}
      {...(onRemoveFile != null && { onRemove: onRemoveFile })}
    />
  )
}
