import { StyleSheet, View } from 'react-native'
import { InlineCta } from 'touchmade/inline-cta'

import copy from '@/copy/inline-cta.json'

import { FittedSample } from './sample-frame'

// The question and the line that it becomes, one above the other.
export function InlineCtaSample() {
  return (
    <FittedSample
      sampleHeight={inlineCtaSampleHeight}
      sampleWidth={inlineCtaSampleWidth}
    >
      <View style={looks.page}>
        <InlineCta
          actionLabel={copy.moveAction}
          description={copy.moveDescription}
          doneLabel={copy.moveDone}
          entrance="none"
          title={copy.moveTitle}
        />

        <InlineCta
          actionLabel={copy.answeredAction}
          defaultDone={true}
          doneLabel={copy.answeredDone}
          entrance="none"
          title={copy.answeredTitle}
        />
      </View>
    </FittedSample>
  )
}

const inlineCtaSampleWidth = 296
const inlineCtaSampleHeight = 206

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
  },
})
