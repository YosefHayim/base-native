import { useState } from 'react'
import { type ChatFile, ChatInput } from 'touchmade/chat-input'
import { Toggle } from 'touchmade/toggle'

import copy from '@/copy/chat-input.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function ChatInputExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <ChatInput
            entrance="none"
            onAttach={ignorePress}
            onSend={ignorePress}
          />
        </ExampleCase>
        <ExampleCase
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
        </ExampleCase>
        <ExampleCase api={copy.filesApi} name={copy.filesName} span="full">
          <FilesChatInput />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="full">
          <ChatInput
            defaultValue={copy.longMessage}
            entrance="none"
            maxLines={4}
            onAttach={ignorePress}
            onSend={ignorePress}
          />
        </ExampleCase>
        <ExampleCase api={copy.actionsApi} name={copy.actionsName} span="half">
          <ChatInput
            actions={
              <Toggle defaultPressed={true} entrance="none">
                {copy.urgentLabel}
              </Toggle>
            }
            entrance="none"
            onSend={ignorePress}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <ChatInput
            disabled={true}
            entrance="none"
            onSend={ignorePress}
            placeholder={copy.disabledPlaceholder}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
