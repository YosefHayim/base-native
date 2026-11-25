import {
  SectionHeader,
  type SectionHeaderAction,
} from 'base-native/section-header'
import { theme } from 'base-native/theme'

import copy from '@/copy/section-header.json'

import { FittedSample } from './sample-frame'

export function SectionHeaderSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <SectionHeader
        actions={headerActions}
        entrance="none"
        layout="buttons"
        requiredMark={null}
        search={null}
        supporting={copy.supporting}
        tabs={null}
        title={copy.sectionTitle}
      />
    </FittedSample>
  )
}

// Line boxes and label widths of this copy. The header does not set them.
const titleLineHeight = 22
const labelLineHeight = 18
const supportingLineWidth = 273
const exportLabelWidth = 44
const inviteLabelWidth = 37
const smallButtonPad = theme.buttonPaddingSmall + theme.buttonPaddingSmall
const exportButtonWidth = exportLabelWidth + smallButtonPad
const inviteButtonWidth = inviteLabelWidth + smallButtonPad
const actionRowWidth = exportButtonWidth + theme.actionGap + inviteButtonWidth
const copyWidthSlack = 8
const headerSampleWidth =
  supportingLineWidth + theme.dialogGap + actionRowWidth + copyWidthSlack
const titleBlockHeight = titleLineHeight + theme.captionGap + labelLineHeight
const headerRuleWidth = 1
const headerSampleHeight = titleBlockHeight + theme.dialogGap + headerRuleWidth

const headerActions = [
  { id: 'export', label: copy.secondary, variant: 'secondary' },
  { id: 'invite', label: copy.primary, variant: 'primary' },
] satisfies readonly SectionHeaderAction[]
