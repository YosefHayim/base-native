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

const buttonPad = theme.buttonPaddingHorizontal + theme.buttonPaddingHorizontal
const shareButtonWidth = 39 + buttonPad
const publishButtonWidth = 49 + buttonPad
const actionRowWidth = shareButtonWidth + theme.actionGap + publishButtonWidth
const headerRowWidth = 339 + theme.dialogGap + actionRowWidth

const pageHeaderSampleWidth =
  theme.dialogPadding + theme.dialogPadding + headerRowWidth + 8
const titleBlockHeight = 36 + theme.captionGap + 18

const pageHeaderSampleHeight =
  1 +
  theme.dialogPadding +
  theme.dialogPadding +
  18 +
  theme.dialogGap +
  titleBlockHeight

const pageCrumbs = [
  { id: 'home', label: copy.crumbHome },
  { id: 'section', label: copy.crumbSection },
  { id: 'page', label: copy.crumbPage },
]
