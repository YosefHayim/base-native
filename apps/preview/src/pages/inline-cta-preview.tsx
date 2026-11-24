import { InlineCta, type InlineCtaProps } from 'base-native/inline-cta'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/inline-cta.json'

const inlineCtaSamples = [
  {
    layout: 'actions',
    primaryLabel: copy.actionsPrimary,
    secondaryLabel: copy.actionsSecondary,
    supporting: copy.actionsSupporting,
    title: copy.actionsTitle,
  },
  {
    imageLabel: copy.imageLabel,
    layout: 'image',
    primaryLabel: copy.imagePrimary,
    supporting: copy.imageSupporting,
    title: copy.imageTitle,
  },
  {
    confirmation: copy.emailConfirmation,
    fieldLabel: copy.emailLabel,
    layout: 'email',
    placeholder: copy.emailPlaceholder,
    submitLabel: copy.emailSubmit,
    supporting: copy.emailSupporting,
    title: copy.emailTitle,
  },
  {
    layout: 'changePlan',
    planName: copy.changePlanName,
    primaryLabel: copy.changePlanPrimary,
    title: copy.changePlanTitle,
  },
  {
    layout: 'upgrade',
    priceLine: copy.upgradePrice,
    primaryLabel: copy.upgradePrimary,
    title: copy.upgradeTitle,
  },
  {
    cardLine: copy.paymentCard,
    layout: 'payment',
    primaryLabel: copy.paymentPrimary,
    title: copy.paymentTitle,
  },
  {
    fileName: copy.receiptFile,
    layout: 'receipt',
    primaryLabel: copy.receiptPrimary,
    title: copy.receiptTitle,
  },
] satisfies readonly InlineCtaProps[]

function showInlineCtaSample(cta: InlineCtaProps) {
  return <InlineCta key={cta.layout} {...cta} />
}

export function InlineCtaPreview() {
  const shownSamples = inlineCtaSamples.map(showInlineCtaSample)

  return <View style={looks.stack}>{shownSamples}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
