import { Button } from 'touchmade/button'

import { AccessNote } from './access-note'
import { dictationProblemWords, messagesWords } from './messages-data'
import type { Dictation } from './use-dictation'

interface DictationNoteProps {
  dictation: Dictation
}

// Says where the sound stays before the first word, and why nothing is heard.
// While it listens, the message field is there instead.
export function DictationNote({ dictation }: DictationNoteProps) {
  const { status, agree, close } = dictation

  if (status == 'off' || status == 'listening') {
    return null
  }

  const writeInstead = (
    <Button
      label={messagesWords.writeInstead}
      size="sm"
      variant="outline"
      onPress={close}
    />
  )

  if (status == 'asking') {
    return (
      <AccessNote
        line={messagesWords.dictateLine}
        title={messagesWords.dictate}
      >
        <Button
          label={messagesWords.startDictating}
          size="sm"
          onPress={agree}
        />
        {writeInstead}
      </AccessNote>
    )
  }

  if (status == 'loading') {
    return (
      <AccessNote
        line={messagesWords.loadingWordsLine}
        title={messagesWords.loadingWords}
      >
        {writeInstead}
      </AccessNote>
    )
  }

  const { title, line } = dictationProblemWords[status]

  return (
    <AccessNote line={line} title={title}>
      {status != 'unsupported' && (
        <Button label={messagesWords.tryAgain} size="sm" onPress={agree} />
      )}
      {writeInstead}
    </AccessNote>
  )
}
