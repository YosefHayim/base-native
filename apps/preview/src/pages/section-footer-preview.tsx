import { Button } from 'base-native/button'
import { SectionFooter } from 'base-native/section-footer'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/section-footer.json'

interface FooterButton {
  id: string
  label: string
  variant: 'primary' | 'secondary'
}

interface FooterSample {
  id: string
  caption: string
  isCard: boolean
}

const actionButtons: readonly FooterButton[] = [
  { id: 'leave', label: copy.leave, variant: 'secondary' },
  { id: 'keep', label: copy.keep, variant: 'primary' },
]

const footerSamples: readonly FooterSample[] = [
  { id: 'actions', caption: copy.actionsCaption, isCard: false },
  { id: 'card', caption: copy.cardCaption, isCard: true },
]

function showActionButton(button: FooterButton) {
  return (
    <Button key={button.id} label={button.label} variant={button.variant} />
  )
}

function showFooterSample(sample: FooterSample) {
  return (
    <View key={sample.id} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>

      <SectionFooter.Root isCard={sample.isCard}>
        <SectionFooter.Actions>
          {actionButtons.map(showActionButton)}
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </View>
  )
}

export function SectionFooterPreview() {
  return <View style={looks.stack}>{footerSamples.map(showFooterSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
    width: '100%',
  },
  sample: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
    width: '100%',
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
