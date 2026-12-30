import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { HeaderNavigation } from 'touchmade/header-navigation'

import copy from '@/copy/header-navigation.json'
import { docsColors } from '@/docs/theme/docs-colors'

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
      <View style={styles.added}>
        <Text style={styles.line}>{copy.showcaseAdded}</Text>
        <Button
          entrance="none"
          label={copy.showcaseRemove}
          size="sm"
          variant="secondary"
          onPress={removeRide}
        />
      </View>
    )
  }

  return (
    <View style={styles.window}>
      <HeaderNavigation
        closeMenuLabel={copy.closeMenu}
        currentCaption={copy.currentCaption}
        entrance="none"
        links={clubLinks}
        menuLabel={copy.menu}
        primaryAction={copy.showcaseNew}
        productName={copy.showcaseName}
        layout="dualTier"
        onPrimaryPress={addRide}
      />

      <View style={styles.page}>
        <Text style={styles.heading}>{copy.showcaseNext}</Text>
        <Text style={styles.line}>{copy.showcaseNextLine}</Text>
        {showNewRide()}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  window: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  page: {
    gap: 6,
    padding: 16,
  },
  heading: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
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
    borderTopColor: design.border,
  },
})
