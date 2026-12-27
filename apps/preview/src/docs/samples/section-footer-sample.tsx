import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { SectionFooter } from 'base-native/section-footer'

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
const leaveLabelWidth = 51
const keepLabelWidth = 62
const mediumButtonPad =
  design.buttonPaddingHorizontal + design.buttonPaddingHorizontal
const leaveButtonWidth = leaveLabelWidth + mediumButtonPad
const keepButtonWidth = keepLabelWidth + mediumButtonPad
const copyWidthSlack = 8
const footerBorderWidth = 1
const footerSampleWidth =
  leaveButtonWidth + design.actionGap + keepButtonWidth + copyWidthSlack
const footerSampleHeight =
  design.dialogGap + design.controlHeight + footerBorderWidth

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
