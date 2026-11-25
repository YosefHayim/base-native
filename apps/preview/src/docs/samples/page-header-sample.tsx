import { PageHeader } from 'base-native/page-header'
import { theme } from 'base-native/theme'

import copy from '@/copy/page-header.json'

import { FittedSample } from './sample-frame'

export function PageHeaderSample() {
  return (
    <FittedSample
      sampleHeight={pageHeaderSampleHeight}
      sampleWidth={pageHeaderSampleWidth}
    >
      <PageHeader
        crumbs={pageCrumbs}
        entrance="none"
        layout="simple"
        picture={null}
        primaryLabel={copy.primary}
        secondaryLabel={copy.secondary}
        supporting={copy.supporting}
        title={copy.pageTitle}
      />
    </FittedSample>
  )
}

// Line boxes and label widths of this copy. The header does not set them.
const labelLineHeight = 18
const pageTitleLineHeight = 36
const supportingLineWidth = 339
const shareLabelWidth = 39
const publishLabelWidth = 49
const buttonPad = theme.buttonPaddingHorizontal + theme.buttonPaddingHorizontal
const shareButtonWidth = shareLabelWidth + buttonPad
const publishButtonWidth = publishLabelWidth + buttonPad
const actionRowWidth = shareButtonWidth + theme.actionGap + publishButtonWidth
const headerRowWidth = supportingLineWidth + theme.dialogGap + actionRowWidth
const copyWidthSlack = 8
const pageHeaderSampleWidth =
  theme.dialogPadding + theme.dialogPadding + headerRowWidth + copyWidthSlack
const titleBlockHeight =
  pageTitleLineHeight + theme.captionGap + labelLineHeight
const headerBorderWidth = 1
const pageHeaderSampleHeight =
  headerBorderWidth +
  theme.dialogPadding +
  theme.dialogPadding +
  labelLineHeight +
  theme.dialogGap +
  titleBlockHeight

const pageCrumbs = [
  { id: 'home', label: copy.crumbHome },
  { id: 'section', label: copy.crumbSection },
  { id: 'page', label: copy.crumbPage },
]
