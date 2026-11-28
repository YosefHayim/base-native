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

const smallButtonPad = theme.buttonPaddingSmall + theme.buttonPaddingSmall
const exportButtonWidth = 44 + smallButtonPad
const inviteButtonWidth = 37 + smallButtonPad
const actionRowWidth = exportButtonWidth + theme.actionGap + inviteButtonWidth

const headerSampleWidth = 273 + theme.dialogGap + actionRowWidth + 8
const titleBlockHeight = 22 + theme.captionGap + 18

const headerSampleHeight = titleBlockHeight + theme.dialogGap + 1

const headerActions = [
  { id: 'export', label: copy.secondary, variant: 'secondary' },
  { id: 'invite', label: copy.primary, variant: 'primary' },
] satisfies readonly SectionHeaderAction[]
