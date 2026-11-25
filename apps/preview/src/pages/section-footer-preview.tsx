import { Button, type ButtonVariant } from 'base-native/button'
import { SectionFooter } from 'base-native/section-footer'
import copy from '@/copy/section-footer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ENTRANCE_NONE = 'none'

interface FooterButton {
  id: string
  label: string
  variant: ButtonVariant
}

interface FooterSample {
  api: string
  id: string
  isCard: boolean
  name: string
}

const actionButtons: readonly FooterButton[] = [
  { id: 'leave', label: copy.leave, variant: 'secondary' },
  { id: 'keep', label: copy.keep, variant: 'primary' },
]

const FOOTER_SAMPLES: readonly FooterSample[] = [
  {
    api: copy.pageApi,
    id: 'actions',
    isCard: false,
    name: copy.actionsCaption,
  },
  {
    api: copy.cardApi,
    id: 'card',
    isCard: true,
    name: copy.cardCaption,
  },
]

function showActionButton(button: FooterButton) {
  return (
    <Button
      key={button.id}
      entrance={ENTRANCE_NONE}
      label={button.label}
      variant={button.variant}
    />
  )
}

function showFooterSample(sample: FooterSample) {
  return (
    <SampleCase key={sample.id} api={sample.api} name={sample.name} span="full">
      <SectionFooter.Root entrance={ENTRANCE_NONE} isCard={sample.isCard}>
        <SectionFooter.Actions>
          {actionButtons.map(showActionButton)}
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </SampleCase>
  )
}

export function SectionFooterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {FOOTER_SAMPLES.map(showFooterSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
