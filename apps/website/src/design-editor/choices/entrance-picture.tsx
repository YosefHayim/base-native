import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Entrance, type EntrancePreset } from 'touchmade/entrance'

import { EntranceSign } from '@/docs/stages/entrance-signs'

import type { PaintedPictureProps } from './choice-tile'

interface EntrancePictureProps extends PaintedPictureProps {
  entrance: EntrancePreset
}

// At rest a sign says where it comes from. Played, a card really enters.
export function EntrancePicture({
  entrance,
  paint,
  playCount,
  isPlaying,
}: EntrancePictureProps) {
  const styles = useStyles(createStyles)

  if (isPlaying) {
    return (
      <Entrance key={playCount} preset={entrance}>
        <View style={[styles.card, { backgroundColor: paint }]}>
          <View style={styles.title} />
          <View style={styles.line} />
        </View>
      </Entrance>
    )
  }

  return <EntranceSign color={paint} preset={entrance} size={24} />
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      width: 34,
      height: 22,
      justifyContent: 'center',
      gap: 3,
      paddingHorizontal: 5,
      borderRadius: 5,
    },
    title: {
      width: 15,
      height: 3,
      borderRadius: 2,
      backgroundColor: design.background,
    },
    line: {
      height: 2,
      borderRadius: 2,
      opacity: 0.55,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
