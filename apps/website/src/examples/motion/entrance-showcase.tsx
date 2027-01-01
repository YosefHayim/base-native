import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Entrance, type EntrancePreset } from 'touchmade/entrance'

import copy from '@/copy/entrance.json'
import { EntranceTiles } from '@/docs/stages/entrance-tiles'
import { docsColors } from '@/docs/theme/docs-colors'
import { useWidthOfScreen } from '@/docs/window/width-of-screen'

const NARROWEST_WINDOW_WITH_TILES_BESIDE = 768

export function EntranceShowcase() {
  const screenWidth = useWidthOfScreen()
  const [preset, setPreset] = useState<EntrancePreset>('pop')
  const [playCount, setPlayCount] = useState(0)
  const [isBooked, setIsBooked] = useState(false)

  const isNarrow = screenWidth < NARROWEST_WINDOW_WITH_TILES_BESIDE

  function playPreset(nextPreset: EntrancePreset) {
    setPreset(nextPreset)
    setPlayCount(playCount + 1)
  }

  function bookOrChange() {
    setIsBooked(isBooked == false)
    setPlayCount(playCount + 1)
  }

  return (
    <View style={[styles.stageAndTiles, isNarrow && styles.stageAboveTiles]}>
      <View style={styles.stage}>
        <Entrance key={playCount} preset={preset} style={styles.card}>
          <Booking isBooked={isBooked} onPress={bookOrChange} />
        </Entrance>
      </View>

      <View style={[styles.tiles, isNarrow && styles.tilesBelow]}>
        <EntranceTiles
          chosenPreset={preset}
          label={copy.tilesLabel}
          size="lg"
          onPress={playPreset}
        />
      </View>
    </View>
  )
}

interface BookingProps {
  isBooked: boolean
  onPress: () => void
}

function Booking({ isBooked, onPress }: BookingProps) {
  if (isBooked) {
    return (
      <>
        <Text style={styles.title}>{copy.bookedTitle}</Text>
        <Text style={styles.line}>{copy.bookedLine}</Text>
        <Button
          entrance="none"
          label={copy.bookedChange}
          style={styles.button}
          variant="outline"
          onPress={onPress}
        />
      </>
    )
  }

  return (
    <>
      <Text style={styles.title}>{copy.cardTitle}</Text>
      <Text style={styles.line}>{copy.cardLine}</Text>
      <Button
        entrance="none"
        label={copy.cardConfirm}
        style={styles.button}
        onPress={onPress}
      />
    </>
  )
}

const styles = StyleSheet.create({
  stageAndTiles: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  stageAboveTiles: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  // Higher than the card, so a card that falls in has room above it.
  stage: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 250,
    padding: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    marginTop: 16,
  },
  tiles: {
    width: 368,
  },
  tilesBelow: {
    width: '100%',
  },
})
