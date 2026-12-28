import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ActivityFeed } from 'touchmade/activity-feed'
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle,
  AttachmentTrigger,
} from 'touchmade/attachment'
import { design } from 'touchmade/design'
import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/activity-feed.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function PressedActivity() {
  const [pressedItemId, setPressedItemId] = useState<string | null>(null)

  return (
    <View style={looks.pressed}>
      <ActivityFeed
        entrance="none"
        items={copy.items}
        onItemPress={setPressedItemId}
      />
      <Text aria-live="polite" style={looks.answer}>
        {writeAnswer(pressedItemId)}
      </Text>
    </View>
  )
}

function ActivityWithFile() {
  const [answer, setAnswer] = useState(copy.quoteHint)

  function openFile() {
    setAnswer(copy.quoteAnswer)
  }

  const quoteWithFile = {
    ...copy.fileItem,
    content: (
      <Attachment entrance="none" size="sm">
        <FileIcon entrance="none" kind="pdf" />
        <AttachmentContent>
          <AttachmentTitle>{copy.quoteFile}</AttachmentTitle>
          <AttachmentDescription>{copy.quoteSize}</AttachmentDescription>
        </AttachmentContent>
        <AttachmentTrigger label={copy.quoteOpen} onPress={openFile} />
      </Attachment>
    ),
  }

  return (
    <View style={looks.pressed}>
      <ActivityFeed entrance="none" items={[quoteWithFile]} />
      <Text aria-live="polite" style={looks.answer}>
        {answer}
      </Text>
    </View>
  )
}

export function ActivityFeedPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <ActivityFeed
            defaultOpenItemIds={['paint']}
            entrance="none"
            items={copy.items}
          />
        </SampleCase>

        <SampleCase api={copy.goApi} name={copy.goName} span="half">
          <PressedActivity />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <SampleCase api={copy.fileApi} name={copy.fileName} span="full">
          <ActivityWithFile />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeAnswer(pressedItemId: string | null) {
  const pressedItem = copy.items.find(function isPressed({ id }) {
    return id == pressedItemId
  })

  if (pressedItem == null) {
    return copy.goHint
  }

  return copy.goAnswer.replace('{title}', pressedItem.title)
}

const looks = StyleSheet.create({
  pressed: {
    width: '100%',
    gap: 24,
  },
  answer: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
