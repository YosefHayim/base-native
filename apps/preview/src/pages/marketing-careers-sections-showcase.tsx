import { MarketingCareersSections } from 'base-native/marketing-careers-sections'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/marketing-careers-sections.json'
import { flushSectionLook, MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingCareersSectionsShowcase() {
  const [note, setNote] = useState('')

  const openings = copy.showcase.openings.map(function addPress(opening) {
    function showChosenRole() {
      setNote(`${copy.showcase.chosenNote} ${opening.title}`)
    }

    return { ...opening, onPress: showChosenRole }
  })

  function startOpenApplication() {
    setNote(copy.showcase.openApplicationNote)
  }

  function showHiringSteps() {
    setNote(copy.showcase.hiringNote)
  }

  return (
    <MarketingSheet>
      <MarketingCareersSections
        entrance="none"
        eyebrow={copy.showcase.eyebrow}
        featureLabel={copy.showcase.featureLabel}
        onPrimaryPress={startOpenApplication}
        onSecondaryPress={showHiringSteps}
        openings={openings}
        primaryLabel={copy.showcase.primaryLabel}
        secondaryLabel={copy.showcase.secondaryLabel}
        style={flushSectionLook}
        description={copy.showcase.description}
        title={copy.showcase.title}
        layout="simple01"
        viewLabel={copy.showcase.viewLabel}
      />

      {note != '' && (
        <Text accessibilityLiveRegion="polite" style={looks.note}>
          {note}
        </Text>
      )}
    </MarketingSheet>
  )
}

const looks = StyleSheet.create({
  note: {
    minHeight: 22,
    color: theme.mutedForeground,
    fontSize: 15,
    textAlign: 'center',
  },
})
