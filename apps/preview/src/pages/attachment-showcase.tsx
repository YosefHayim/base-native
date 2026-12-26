import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'base-native/attachment'
import { Bubble, BubbleContent } from 'base-native/bubble'
import { Button } from 'base-native/button'
import { FileIcon } from 'base-native/file-icon'
import { Icon } from 'base-native/icon'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

import copy from '@/copy/attachment.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function AttachmentShowcase() {
  const [isAttached, setIsAttached] = useState(true)

  function handleRemove() {
    setIsAttached(false)
  }

  function handleAttach() {
    setIsAttached(true)
  }

  return (
    <ShowcaseSheet>
      <Bubble entrance="none" variant="secondary">
        <BubbleContent>{copy.showcaseRequest}</BubbleContent>
      </Bubble>

      <Draft
        isAttached={isAttached}
        onAttach={handleAttach}
        onRemove={handleRemove}
      />
    </ShowcaseSheet>
  )
}

interface DraftProps {
  isAttached: boolean
  onAttach: () => void
  onRemove: () => void
}

function Draft({ isAttached, onAttach, onRemove }: DraftProps) {
  if (isAttached == false) {
    return (
      <Button
        label={copy.showcaseAttach}
        variant="outline"
        onPress={onAttach}
      />
    )
  }

  return (
    <Attachment entrance="fade" style={looks.file}>
      <AttachmentMedia>
        <FileIcon entrance="none" height={32} kind="pdf" width={32} />
      </AttachmentMedia>

      <AttachmentContent style={looks.words}>
        <AttachmentTitle>{copy.showcaseFile}</AttachmentTitle>
        <AttachmentDescription>{copy.showcaseSize}</AttachmentDescription>
      </AttachmentContent>

      <AttachmentActions>
        <AttachmentAction onPress={onRemove}>
          <Icon color="mutedForeground" name="close" width={16} />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

const looks = StyleSheet.create({
  file: {
    alignSelf: 'stretch',
  },
  words: {
    flex: 1,
  },
})
