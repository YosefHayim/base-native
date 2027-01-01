import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { ButtonGroup } from 'touchmade/button-group'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/streaming-text.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

export const streamingTextPlayground = createPlayground({
  control: StreamingText,
  apiRows: copy.api,
  otherKitParts: [Bubble, BubbleContent],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/button-group': { ButtonGroup },
    'touchmade/streaming-text': { StreamingText },
  },
  dataTypes: { status: 'StreamingTextStatus' },
  start: (
    <>
      <StreamingText
        status="done"
        text={copy.playgroundStart}
        wordsPerSecond={14}
      />
      <ButtonGroup>
        <Button
          label={copy.playgroundBack}
          variant="outline"
          onPress={changesSettingTo(
            'text',
            copy.playgroundStart,
            'handleBackPress',
          )}
        />
        <Button
          label={copy.playgroundMore}
          variant="outline"
          onPress={changesSettingTo(
            'text',
            copy.playgroundText,
            'handleMorePress',
          )}
        />
      </ButtonGroup>
    </>
  ),
  kinds: { wordsPerSecond: { type: 'number', least: 2, most: 40, step: 2 } },
  isWide: true,
})
