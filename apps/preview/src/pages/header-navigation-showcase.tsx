import { Button } from 'base-native/button'
import { HeaderNavigation } from 'base-native/header-navigation'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/header-navigation.json'
import { docsColors } from '@/docs/docs-colors'

const clubLinks = [
  {
    name: copy.showcaseRides,
    sublinks: [copy.showcaseUpcoming, copy.showcasePast],
  },
  {
    name: copy.showcaseMembers,
    sublinks: [copy.showcaseRiders, copy.showcaseLeaders],
  },
  {
    name: copy.showcaseRoutes,
    sublinks: [copy.showcaseRoad, copy.showcaseGravel],
  },
]

export function HeaderNavigationShowcase() {
  const [hasNewRide, setHasNewRide] = useState(false)

  function addRide() {
    setHasNewRide(true)
  }

  function removeRide() {
    setHasNewRide(false)
  }

  function showNewRide() {
    if (hasNewRide == false) {
      return null
    }

    return (
      <View style={looks.added}>
        <Text style={looks.line}>{copy.showcaseAdded}</Text>
        <Button
          entrance="none"
          label={copy.showcaseRemove}
          size="small"
          variant="secondary"
          onPress={removeRide}
        />
      </View>
    )
  }

  return (
    <View style={looks.window}>
      <HeaderNavigation
        closeMenuLabel={copy.closeMenu}
        currentCaption={copy.currentCaption}
        entrance="none"
        links={clubLinks}
        menuLabel={copy.menu}
        primaryAction={copy.showcaseNew}
        productName={copy.showcaseName}
        tier="dualTier"
        onPrimaryAction={addRide}
      />

      <View style={looks.page}>
        <Text style={looks.heading}>{copy.showcaseNext}</Text>
        <Text style={looks.line}>{copy.showcaseNextLine}</Text>
        {showNewRide()}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  window: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
  page: {
    gap: 6,
    padding: 16,
  },
  heading: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  added: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
})
