import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { TextField } from 'touchmade/text-field'
import { UndoButton } from 'touchmade/undo-button'

import copy from '@/copy/undo-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function UndoButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <SampleCase api={copy.deleteApi} name={copy.deleteName} span="half">
          <UndoButton
            words={{ jobDone: copy.deleteDone }}
            label={copy.deleteLabel}
            onCommit={doNothing}
            variant="destructive"
          />
        </SampleCase>

        <SampleCase api={copy.leaveApi} name={copy.leaveName} span="half">
          <UndoButton
            words={{ jobDone: copy.leaveDone }}
            label={copy.leaveLabel}
            onCommit={doNothing}
            size="sm"
            variant="secondary"
          />
        </SampleCase>

        <SampleCase api={copy.archiveApi} name={copy.archiveName} span="full">
          <UndoButton
            words={{ jobDone: copy.archiveDone }}
            label={copy.archiveLabel}
            onCommit={doNothing}
            seconds={10}
            size="lg"
            variant="outline"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.holdNote} title={copy.holdTitle}>
        <SampleCase api={copy.messageApi} name={copy.messageName} span="full">
          <MessageComposer />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.composer}>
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
        style={looks.sendPlace}
      />
    </View>
  )
}

function doNothing() {}

const looks = StyleSheet.create({
  composer: {
    width: '100%',
    maxWidth: 340,
    gap: 12,
  },
  sendPlace: {
    alignSelf: 'flex-end',
  },
})
