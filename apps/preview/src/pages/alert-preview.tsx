import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/alert.json'

const ALERT_SAMPLES = [
  {
    id: 'default',
    caption: copy.defaultCaption,
    title: copy.defaultTitle,
    message: copy.defaultMessage,
    variant: 'default',
  },
  {
    id: 'destructive',
    caption: copy.destructiveCaption,
    title: copy.destructiveTitle,
    message: copy.destructiveMessage,
    variant: 'destructive',
  },
] as const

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
  caption: string
  title: string
  message: string
  variant: (typeof ALERT_SAMPLES)[number]['variant']
}

function AlertSample({ caption, title, message, variant }: AlertSampleProps) {
  const isDefaultLook = variant == 'default'

  if (isDefaultLook) {
    return (
      <View style={looks.sample}>
        <Text style={looks.caption}>{caption}</Text>
        <Alert>
          <AlertCopy message={message} title={title} />
        </Alert>
      </View>
    )
  }

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      <Alert variant={variant}>
        <AlertCopy message={message} title={title} />
      </Alert>
    </View>
  )
}

function showAlertSample(sample: (typeof ALERT_SAMPLES)[number]) {
  return (
    <AlertSample
      key={sample.id}
      caption={sample.caption}
      message={sample.message}
      title={sample.title}
      variant={sample.variant}
    />
  )
}

export function AlertPreview() {
  return <View style={looks.stack}>{ALERT_SAMPLES.map(showAlertSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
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
