import { InlineCta } from 'base-native/inline-cta'
import { theme } from 'base-native/theme'

import copy from '@/copy/inline-cta.json'

import { FittedSample } from './sample-frame'

export function InlineCtaSample() {
  return (
    <FittedSample
      sampleHeight={inlineCtaSampleHeight}
      sampleWidth={inlineCtaSampleWidth}
    >
      <InlineCta
        entrance="none"
        layout="actions"
        primaryLabel={copy.actionsPrimary}
        secondaryLabel={copy.actionsSecondary}
        supporting={copy.actionsSupporting}
        title={copy.actionsTitle}
      />
    </FittedSample>
  )
}

// Line boxes and label widths of this copy. The card does not set them.

const smallButtonPad = theme.buttonPaddingSmall + theme.buttonPaddingSmall
const notNowButtonWidth = 55 + smallButtonPad
const readNoteButtonWidth = 92 + smallButtonPad
const buttonRowWidth = notNowButtonWidth + theme.actionGap + readNoteButtonWidth
const CARD_BORDER_WIDTH = 1

const inlineCtaSampleWidth =
  theme.dialogPadding +
  theme.dialogPadding +
  CARD_BORDER_WIDTH +
  CARD_BORDER_WIDTH +
  368 +
  theme.dialogGap +
  buttonRowWidth +
  8
const copyBlockHeight = 22 + theme.captionGap + 18
const inlineCtaSampleHeight =
  theme.dialogPadding +
  theme.dialogPadding +
  CARD_BORDER_WIDTH +
  CARD_BORDER_WIDTH +
  copyBlockHeight
