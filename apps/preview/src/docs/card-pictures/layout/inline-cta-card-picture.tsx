import { StyleSheet, View } from 'react-native'
import { InlineCta } from 'touchmade/inline-cta'

import copy from '@/copy/inline-cta.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

// The question and the line that it becomes, one above the other.
export function InlineCtaCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={inlineCtaCardPictureHeight}
      cardPictureWidth={inlineCtaCardPictureWidth}
    >
      <View style={styles.page}>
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
    </FittedCardPicture>
  )
}

const inlineCtaCardPictureWidth = 296
const inlineCtaCardPictureHeight = 206

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
  },
})
