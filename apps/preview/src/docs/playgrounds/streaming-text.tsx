import { Button } from 'base-native/button'
import { ButtonGroup } from 'base-native/button-group'
import { StreamingText } from 'base-native/streaming-text'

import copy from '@/copy/streaming-text.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

export const streamingTextPlayground = createPlayground({
  control: StreamingText,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/button-group': { ButtonGroup },
    'base-native/streaming-text': { StreamingText },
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
