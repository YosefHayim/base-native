import { Button } from 'base-native/button'
import { Toaster, toast } from 'base-native/sonner'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sonner.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SonnerShowcase() {
  const [isPublished, setIsPublished] = useState(false)

  function takeBack() {
    setIsPublished(false)
    toast.dismiss()
  }

  function publishSchedule() {
    setIsPublished(true)
    toast.dismiss()
    toast.success(copy.showcaseToast, {
      description: copy.showcaseToastLine,
      actionLabel: copy.actionLabel,
      onActionPress: takeBack,
    })
  }

  return (
    <ShowcaseSheet>
      <View style={looks.stage}>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{readStatus(isPublished)}</Text>
        </View>

        <Button
          entrance="none"
          isDisabled={isPublished}
          label={copy.showcasePublish}
          onPress={publishSchedule}
        />

        <View>{copy.showcaseShifts.map(showShift)}</View>

        <Toaster
          entrance="none"
          position="bottom-center"
          style={looks.toaster}
        />
      </View>
    </ShowcaseSheet>
  )
}

function readStatus(isPublished: boolean) {
  if (isPublished) {
    return copy.showcasePublished
  }

  return copy.showcaseDraft
}

interface Shift {
  day: string
  crew: string
}

function showShift(shift: Shift) {
  return (
    <View key={shift.day} style={looks.shift}>
      <Text style={looks.day}>{shift.day}</Text>
      <Text style={looks.line}>{shift.crew}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    gap: 20,
  },
  toaster: {
    left: 0,
    right: 0,
    bottom: -8,
  },
  shift: {
    gap: 2,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  day: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  words: {
    gap: 2,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
