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
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function PressedActivity() {
  const [pressedItemId, setPressedItemId] = useState<string | null>(null)

  return (
    <View style={styles.pressed}>
      <ActivityFeed
        entrance="none"
        items={copy.items}
        onItemPress={setPressedItemId}
      />
      <Text aria-live="polite" style={styles.answer}>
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
    <View style={styles.pressed}>
      <ActivityFeed entrance="none" items={[quoteWithFile]} />
      <Text aria-live="polite" style={styles.answer}>
        {answer}
      </Text>
    </View>
  )
}

export function ActivityFeedExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <ActivityFeed
            defaultOpenItemIds={['paint']}
            entrance="none"
            items={copy.items}
          />
        </ExampleCase>

        <ExampleCase api={copy.goApi} name={copy.goName} span="half">
          <PressedActivity />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <ExampleCase api={copy.fileApi} name={copy.fileName} span="full">
          <ActivityWithFile />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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

const styles = StyleSheet.create({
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
