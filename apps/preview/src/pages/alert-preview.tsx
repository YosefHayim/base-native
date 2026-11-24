import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/alert.json'

interface AlertSample {
  caption: string
  id: string
  layout: 'stacked' | 'floating' | 'banner'
  message: string
  title: string
  variant: 'default' | 'destructive'
}

const alertSamples: readonly AlertSample[] = [
  {
    id: 'default',
    caption: copy.defaultCaption,
    title: copy.defaultTitle,
    message: copy.defaultMessage,
    variant: 'default',
    layout: 'stacked',
  },
  {
    id: 'destructive',
    caption: copy.destructiveCaption,
    title: copy.destructiveTitle,
    message: copy.destructiveMessage,
    variant: 'destructive',
    layout: 'stacked',
  },
  {
    id: 'floating',
    caption: copy.floatingCaption,
    title: copy.floatingTitle,
    message: copy.floatingMessage,
    variant: 'default',
    layout: 'floating',
  },
  {
    id: 'banner',
    caption: copy.bannerCaption,
    title: copy.bannerTitle,
    message: copy.bannerMessage,
    variant: 'default',
    layout: 'banner',
  },
]

interface AlertCopyProps {
  title: string
  message: string
}

function AlertCopy({ title, message }: AlertCopyProps) {
  return (
    <>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </>
  )
}

interface AlertSampleProps {
  sample: AlertSample
}

function StackedSample({ sample }: AlertSampleProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>

      <View style={looks.narrow}>
        <Alert layout="stacked" variant={sample.variant}>
          <AlertCopy message={sample.message} title={sample.title} />
        </Alert>
      </View>
    </View>
  )
}

function ActionSample({ sample }: AlertSampleProps) {
  const [isShown, setIsShown] = useState(true)

  function hideAlert() {
    setIsShown(false)
  }

  const isHidden = isShown == false

  if (isHidden) {
    return (
      <View style={looks.sample}>
        <Text style={looks.caption}>{sample.caption}</Text>
      </View>
    )
  }

  const isBanner = sample.layout == 'banner'
  const frame = isBanner ? null : looks.narrow

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>

      <View style={frame}>
        <Alert
          confirmLabel={copy.confirm}
          dismissLabel={copy.dismiss}
          layout={sample.layout}
          onDismiss={hideAlert}
          variant={sample.variant}
        >
          <AlertCopy message={sample.message} title={sample.title} />
        </Alert>
      </View>
    </View>
  )
}

function showAlertSample(sample: AlertSample) {
  const isStacked = sample.layout == 'stacked'

  if (isStacked) {
    return <StackedSample key={sample.id} sample={sample} />
  }

  return <ActionSample key={sample.id} sample={sample} />
}

export function AlertPreview() {
  return <View style={looks.stack}>{alertSamples.map(showAlertSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    width: '100%',
    gap: theme.dialogGap,
  },
  narrow: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
  },
  sample: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
