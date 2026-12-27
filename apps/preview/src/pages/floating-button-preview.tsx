import { design } from 'base-native/design'
import { FloatingButton } from 'base-native/floating-button'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/floating-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function FullWidthSample() {
  const [pageLine, setPageLine] = useState(copy.waitingLine)

  function handleContinue() {
    setPageLine(copy.continuedLine)
  }

  return (
    <View style={looks.page}>
      <Text style={looks.heading}>{copy.pageHeading}</Text>
      <Text style={looks.line}>{pageLine}</Text>
      <FloatingButton
        entrance="none"
        label={copy.continueLabel}
        onPress={handleContinue}
      />
    </View>
  )
}

function BesideSample() {
  const [pageLine, setPageLine] = useState(copy.waitingLine)

  function handleDismiss() {
    setPageLine(copy.dismissedLine)
  }

  function handleSave() {
    setPageLine(copy.savedLine)
  }

  return (
    <View style={looks.page}>
      <Text style={looks.heading}>{copy.pageHeading}</Text>
      <Text style={looks.line}>{pageLine}</Text>
      <FloatingButton
        entrance="none"
        label={copy.saveLabel}
        onPress={handleSave}
        onSecondaryPress={handleDismiss}
        secondaryLabel={copy.dismissLabel}
      />
    </View>
  )
}

export function FloatingButtonPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.placementsNote} title={copy.placementsTitle}>
        <SampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullWidthSample />
        </SampleCase>
        <SampleCase api={copy.besideApi} name={copy.besideName} span="half">
          <BesideSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const pageHeight = 168
const pageBorderWidth = 1

const looks = StyleSheet.create({
  page: {
    alignSelf: 'stretch',
    width: '100%',
    height: pageHeight,
    overflow: 'hidden',
    borderWidth: pageBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
    padding: design.dialogPadding,
  },
  heading: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '600',
  },
  line: {
    marginTop: design.captionGap,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
