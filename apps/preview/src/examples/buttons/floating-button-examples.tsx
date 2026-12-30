import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { FloatingButton } from 'touchmade/floating-button'

import copy from '@/copy/floating-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

function FullWidthExample() {
  const [pageLine, setPageLine] = useState(copy.waitingLine)

  function handleContinue() {
    setPageLine(copy.continuedLine)
  }

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>{copy.pageHeading}</Text>
      <Text style={styles.line}>{pageLine}</Text>
      <FloatingButton
        entrance="none"
        label={copy.continueLabel}
        onPress={handleContinue}
      />
    </View>
  )
}

function BesideExample() {
  const [pageLine, setPageLine] = useState(copy.waitingLine)

  function handleDismiss() {
    setPageLine(copy.dismissedLine)
  }

  function handleSave() {
    setPageLine(copy.savedLine)
  }

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>{copy.pageHeading}</Text>
      <Text style={styles.line}>{pageLine}</Text>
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

export function FloatingButtonExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placementsNote} title={copy.placementsTitle}>
        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullWidthExample />
        </ExampleCase>
        <ExampleCase api={copy.besideApi} name={copy.besideName} span="half">
          <BesideExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const pageHeight = 168

const styles = StyleSheet.create({
  page: {
    alignSelf: 'stretch',
    width: '100%',
    height: pageHeight,
    overflow: 'hidden',
    borderWidth: 1,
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
