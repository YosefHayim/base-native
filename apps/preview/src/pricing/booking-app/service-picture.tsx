import { Image, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { photoFiles } from './photo-files'
import type { Service } from './salon'
import { type Story, writeStory } from './story'
import words from './words.json'

const PHOTO_RATIO = 1.25

const OWN_COLOR = 'var(--yours)'

interface ServicePictureProps {
  service: Service
  width: number
  height: number
  radius?: number
}

// In a painted photo the color of the business shines through: the light and
// everything else is painted over it.
export function ServicePicture({
  service,
  width,
  height,
  radius = 12,
}: ServicePictureProps) {
  const frame = { width, height, borderRadius: radius }
  const photoWidth = Math.max(width, height * PHOTO_RATIO)
  const fill = { width: photoWidth, height: photoWidth / PHOTO_RATIO }

  return (
    <View style={[styles.frame, frame]}>
      <View style={fill}>
        <View style={styles.painted}>
          <Image source={photoFiles[service.photo]} style={styles.photo} />
        </View>
      </View>
    </View>
  )
}

// What was chosen so far, on every screen after it.
export function ChosenService({
  story,
  service,
}: {
  story: Story
  service: Service
}) {
  return (
    <View style={styles.chosen}>
      <ServicePicture height={64} service={service} width={80} />
      <View style={styles.chosenWords}>
        <Text numberOfLines={1} style={styles.chosenName}>
          {service.name}
        </Text>
        <Text style={styles.chosenLine}>
          {writeStory(words.client.lengthAndPrice, story)}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: '100%',
  },
  painted: {
    width: '100%',
    height: '100%',
    backgroundColor: OWN_COLOR,
  },
  frame: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  chosenWords: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  chosenName: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 23,
  },
  chosenLine: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
})
