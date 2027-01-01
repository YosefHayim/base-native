import { useState } from 'react'
import { StyleSheet } from 'react-native'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { FileIcon } from 'touchmade/file-icon'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/attachment.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
    <Attachment entrance="fade" style={styles.file}>
      <AttachmentMedia>
        <FileIcon entrance="none" height={32} kind="pdf" width={32} />
      </AttachmentMedia>

      <AttachmentContent style={styles.words}>
        <AttachmentTitle>{copy.showcaseFile}</AttachmentTitle>
        <AttachmentDescription>{copy.showcaseSize}</AttachmentDescription>
      </AttachmentContent>

      <AttachmentActions>
        <AttachmentAction label={copy.showcaseRemove} onPress={onRemove}>
          <Icon color="mutedForeground" name="close" width={16} />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

const styles = StyleSheet.create({
  file: {
    alignSelf: 'stretch',
  },
  words: {
    flex: 1,
  },
})
