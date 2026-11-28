import { Button } from 'base-native/button'
import { SectionFooter } from 'base-native/section-footer'
import { theme } from 'base-native/theme'

import copy from '@/copy/section-footer.json'

import { FittedSample } from './sample-frame'

interface FooterAction {
  id: string
  label: string
  variant: 'primary' | 'secondary'
}

export function SectionFooterSample() {
  return (
    <FittedSample
      sampleHeight={footerSampleHeight}
      sampleWidth={footerSampleWidth}
    >
      <SectionFooter.Root entrance="none">
        <SectionFooter.Actions>
          {footerActions.map(showFooterAction)}
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </FittedSample>
  )
}

// Label widths of the footer copy at 14px medium. The row does not set them.

const mediumButtonPad =
  theme.buttonPaddingHorizontal + theme.buttonPaddingHorizontal
const leaveButtonWidth = 51 + mediumButtonPad
const keepButtonWidth = 62 + mediumButtonPad

const footerSampleWidth =
  leaveButtonWidth + theme.actionGap + keepButtonWidth + 8
const footerSampleHeight = theme.dialogGap + theme.controlHeight + 1

function showFooterAction(action: FooterAction) {
  return (
    <Button
      entrance="none"
      key={action.id}
      label={action.label}
      variant={action.variant}
    />
  )
}

const footerActions = [
  { id: 'leave', label: copy.leave, variant: 'secondary' },
  { id: 'keep', label: copy.keep, variant: 'primary' },
] satisfies readonly FooterAction[]
