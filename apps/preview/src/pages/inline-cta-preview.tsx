import { InlineCta, type InlineCtaProps } from 'base-native/inline-cta'
import copy from '@/copy/inline-cta.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface InlineCtaSample {
  api: string
  cta: InlineCtaProps
  name: string
}

const INLINE_CTA_SAMPLES: readonly InlineCtaSample[] = [
  {
    api: copy.actionsApi,
    cta: {
      layout: 'actions',
      primaryLabel: copy.actionsPrimary,
      secondaryLabel: copy.actionsSecondary,
      description: copy.actionsSupporting,
      title: copy.actionsTitle,
    },
    name: copy.actionsCase,
  },
  {
    api: copy.imageApi,
    cta: {
      imageLabel: copy.imageLabel,
      layout: 'image',
      primaryLabel: copy.imagePrimary,
      description: copy.imageSupporting,
      title: copy.imageTitle,
    },
    name: copy.imageCase,
  },
  {
    api: copy.emailApi,
    cta: {
      confirmation: copy.emailConfirmation,
      fieldLabel: copy.emailLabel,
      layout: 'email',
      placeholder: copy.emailPlaceholder,
      submitLabel: copy.emailSubmit,
      description: copy.emailSupporting,
      title: copy.emailTitle,
    },
    name: copy.emailCase,
  },
  {
    api: copy.changePlanApi,
    cta: {
      layout: 'changePlan',
      planName: copy.changePlanName,
      primaryLabel: copy.changePlanPrimary,
      title: copy.changePlanTitle,
    },
    name: copy.changePlanCase,
  },
  {
    api: copy.upgradeApi,
    cta: {
      layout: 'upgrade',
      priceLine: copy.upgradePrice,
      primaryLabel: copy.upgradePrimary,
      title: copy.upgradeTitle,
    },
    name: copy.upgradeCase,
  },
  {
    api: copy.paymentApi,
    cta: {
      cardLine: copy.paymentCard,
      layout: 'payment',
      primaryLabel: copy.paymentPrimary,
      title: copy.paymentTitle,
    },
    name: copy.paymentCase,
  },
  {
    api: copy.receiptApi,
    cta: {
      fileName: copy.receiptFile,
      layout: 'receipt',
      primaryLabel: copy.receiptPrimary,
      title: copy.receiptTitle,
    },
    name: copy.receiptCase,
  },
]

function showInlineCtaSample(sample: InlineCtaSample) {
  return (
    <SampleCase
      key={sample.cta.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <InlineCta {...sample.cta} entrance="none" />
    </SampleCase>
  )
}

export function InlineCtaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {INLINE_CTA_SAMPLES.map(showInlineCtaSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
