import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { TextField } from 'touchmade/text-field'
import { UndoButton } from 'touchmade/undo-button'

import copy from '@/copy/undo-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function UndoButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.deleteApi} name={copy.deleteName} span="half">
          <UndoButton
            words={{ jobDone: copy.deleteDone }}
            label={copy.deleteLabel}
            onCommit={doNothing}
            variant="destructive"
          />
        </ExampleCase>

        <ExampleCase api={copy.leaveApi} name={copy.leaveName} span="half">
          <UndoButton
            words={{ jobDone: copy.leaveDone }}
            label={copy.leaveLabel}
            onCommit={doNothing}
            size="sm"
            variant="secondary"
          />
        </ExampleCase>

        <ExampleCase api={copy.archiveApi} name={copy.archiveName} span="full">
          <UndoButton
            words={{ jobDone: copy.archiveDone }}
            label={copy.archiveLabel}
            onCommit={doNothing}
            seconds={10}
            size="lg"
            variant="outline"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.holdNote} title={copy.holdTitle}>
        <ExampleCase api={copy.messageApi} name={copy.messageName} span="full">
          <MessageComposer />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function MessageComposer() {
  const [message, setMessage] = useState(copy.messageText)
  const [isSending, setIsSending] = useState(false)

  function changeMessage(typedMessage: string) {
    setMessage(typedMessage)
    setIsSending(false)
  }

  function clearMessage() {
    setMessage('')
  }

  return (
    <View style={styles.composer}>
      <TextField
        entrance="none"
        label={copy.messageLabel}
        onChangeText={changeMessage}
        placeholder={copy.messagePlaceholder}
        value={message}
      />

      <UndoButton
        counting={isSending}
        disabled={message == ''}
        words={{ jobDone: copy.messageSent }}
        label={copy.messageSend}
        onCommit={clearMessage}
        onCountingChange={setIsSending}
        style={styles.sendPlace}
      />
    </View>
  )
}

function doNothing() {}

const styles = StyleSheet.create({
  composer: {
    width: '100%',
    maxWidth: 340,
    gap: 12,
  },
  sendPlace: {
    alignSelf: 'flex-end',
  },
})
