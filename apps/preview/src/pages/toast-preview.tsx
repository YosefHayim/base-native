import { ToastProvider, Toaster, toast } from 'base-native/toast'
import { theme } from 'base-native/theme'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toast.json'

const triggerBorderWidth = 1
const hostMinHeight = 280

const TOAST_SAMPLES = [
  {
    id: 'default',
    label: copy.showDefault,
    title: copy.defaultTitle,
    description: copy.defaultDescription,
    variant: 'default',
  },
  {
    id: 'destructive',
    label: copy.showDestructive,
    title: copy.destructiveTitle,
    description: copy.destructiveDescription,
    variant: 'destructive',
  },
] as const

type ToastSample = (typeof TOAST_SAMPLES)[number]

function publishSample(sample: ToastSample) {
  const isDefaultLook = sample.variant == 'default'

  if (isDefaultLook) {
    toast({
      title: sample.title,
      description: sample.description,
    })
    return
  }

  toast({
    title: sample.title,
    description: sample.description,
    variant: sample.variant,
  })
}

interface ToastTriggerProps {
  sample: ToastSample
}

function ToastTrigger({ sample }: ToastTriggerProps) {
  function handleShowPress() {
    publishSample(sample)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleShowPress}
      style={looks.trigger}
    >
      <Text style={looks.triggerLabel}>{sample.label}</Text>
    </Pressable>
  )
}

function showTrigger(sample: ToastSample) {
  return <ToastTrigger key={sample.id} sample={sample} />
}

export function ToastPreview() {
  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <View style={looks.actions}>{TOAST_SAMPLES.map(showTrigger)}</View>
      </View>

      <Toaster />
    </ToastProvider>
  )
}

const looks = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    minHeight: hostMinHeight,
    width: '100%',
  },
  stage: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
