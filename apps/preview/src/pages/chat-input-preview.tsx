import { type ChatFile, ChatInput } from 'base-native/chat-input'
import { Toggle } from 'base-native/toggle'
import { useState } from 'react'

import copy from '@/copy/chat-input.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const MOVING_FILES: readonly ChatFile[] = [
  { ...copy.completeFile, status: 'complete' },
  { ...copy.uploadingFile, status: 'uploading' },
  { ...copy.failedFile, status: 'failed' },
]

function ignorePress() {}

export function FilesChatInput() {
  const [files, setFiles] = useState(MOVING_FILES)

  function handleRemove(fileId: string) {
    const otherFiles = files.filter(function isOther(file) {
      return file.id != fileId
    })

    setFiles(otherFiles)
  }

  return (
    <ChatInput
      entrance="none"
      files={files}
      onAttach={ignorePress}
      onRemove={handleRemove}
      onSend={ignorePress}
    />
  )
}

export function ChatInputPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <ChatInput
            entrance="none"
            onAttach={ignorePress}
            onSend={ignorePress}
          />
        </SampleCase>
        <SampleCase
          api={copy.answeringApi}
          name={copy.answeringName}
          span="half"
        >
          <ChatInput
            busy={true}
            entrance="none"
            onAttach={ignorePress}
            onSend={ignorePress}
            onStop={ignorePress}
          />
        </SampleCase>
        <SampleCase api={copy.filesApi} name={copy.filesName} span="full">
          <FilesChatInput />
        </SampleCase>
        <SampleCase api={copy.longApi} name={copy.longName} span="full">
          <ChatInput
            defaultValue={copy.longMessage}
            entrance="none"
            maxLines={4}
            onAttach={ignorePress}
            onSend={ignorePress}
          />
        </SampleCase>
        <SampleCase api={copy.actionsApi} name={copy.actionsName} span="half">
          <ChatInput
            actions={
              <Toggle defaultPressed={true} entrance="none">
                {copy.urgentLabel}
              </Toggle>
            }
            entrance="none"
            onSend={ignorePress}
          />
        </SampleCase>
        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <ChatInput
            disabled={true}
            entrance="none"
            onSend={ignorePress}
            placeholder={copy.disabledPlaceholder}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
