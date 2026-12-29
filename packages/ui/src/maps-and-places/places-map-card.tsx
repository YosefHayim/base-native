import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import type { MapPlace } from './places-map-groups'
import { CloseButton, PANEL_WIDTH } from './places-map-list'

interface PlacesMapCardProps {
  place: MapPlace
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

// The chosen place, over the lower part of the map.
export function PlacesMapCard({
  place,
  closeLabel,
  onClose,
  children,
}: PlacesMapCardProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityLabel={place.title}
      role="group"
      style={looks.card}
      testID="places-map-card"
    >
      <View style={looks.heading}>
        <Text style={looks.title}>{place.title}</Text>
        <CloseButton label={closeLabel} onPress={onClose} />
      </View>

      <ScrollView contentContainerStyle={looks.content} style={looks.scroller}>
        {place.description != null && (
          <Text style={looks.line}>{place.description}</Text>
        )}
        {children}
      </ScrollView>
    </View>
  )
}

const CARD_PADDING = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      width: '100%',
      maxWidth: PANEL_WIDTH,
      flexShrink: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingStart: CARD_PADDING,
    },
    title: {
      flexShrink: 1,
      paddingTop: 11,
      color: design.foreground,
      fontSize: 17,
      lineHeight: 22,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    scroller: {
      flexGrow: 0,
      flexShrink: 1,
    },
    content: {
      gap: 12,
      paddingHorizontal: CARD_PADDING,
      paddingBottom: 14,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
