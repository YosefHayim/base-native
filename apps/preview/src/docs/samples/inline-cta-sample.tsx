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
const titleLineHeight = 22
const labelLineHeight = 18
const supportingLineWidth = 368
const notNowLabelWidth = 55
const readNoteLabelWidth = 92
const smallButtonPad = theme.buttonPaddingSmall + theme.buttonPaddingSmall
const notNowButtonWidth = notNowLabelWidth + smallButtonPad
const readNoteButtonWidth = readNoteLabelWidth + smallButtonPad
const buttonRowWidth = notNowButtonWidth + theme.actionGap + readNoteButtonWidth
const cardBorderWidth = 1
const copyWidthSlack = 8
const inlineCtaSampleWidth =
  theme.dialogPadding +
  theme.dialogPadding +
  cardBorderWidth +
  cardBorderWidth +
  supportingLineWidth +
  theme.dialogGap +
  buttonRowWidth +
  copyWidthSlack
const copyBlockHeight = titleLineHeight + theme.captionGap + labelLineHeight
const inlineCtaSampleHeight =
  theme.dialogPadding +
  theme.dialogPadding +
  cardBorderWidth +
  cardBorderWidth +
  copyBlockHeight
