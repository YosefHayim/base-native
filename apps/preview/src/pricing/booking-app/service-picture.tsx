import { Image, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { CroppedImage } from 'touchmade/image-cropper'
import words from '@/copy/pricing.json'
import { photoFiles } from './photo-files'
import type { Service, ServicePhoto } from './salon'
import { type Story, writeStory } from './story'

export const PHOTO_RATIO = 1.25

const OWN_COLOR = 'var(--yours)'

// Where a service has no picture. The style sheet of the row mixes it.
export const LETTER_GROUND = 'var(--letter-ground)'

// The photo fills its parent. In a painted one the color of the business shines
// through: the light and everything else is painted over it.
export function Photo({ photo }: { photo: ServicePhoto }) {
  if (photo.kind == 'own') {
    return <Image source={{ uri: photo.address }} style={looks.photo} />
  }

  return (
    <View style={looks.painted}>
      <Image source={photoFiles[photo.name]} style={looks.photo} />
    </View>
  )
}

export function readPhotoRatio(photo: ServicePhoto) {
  if (photo.kind == 'own') {
    return photo.ratio
  }

  return PHOTO_RATIO
}

interface ServicePictureProps {
  service: Service
  width: number
  height: number
  radius?: number
}

export function ServicePicture({
  service,
  width,
  height,
  radius = 12,
}: ServicePictureProps) {
  const { picture, name } = service
  const frame = { width, height, borderRadius: radius }

  // A service without a picture carries its first letter, in the same color.
  if (picture == null) {
    return (
      <View style={[looks.frame, looks.letterFrame, frame]}>
        <Text style={[looks.letter, { fontSize: Math.min(height * 0.5, 72) }]}>
          {name.slice(0, 1)}
        </Text>
      </View>
    )
  }

  const { photo, crop } = picture
  const photoWidth = Math.max(width, height * PHOTO_RATIO)
  const fill = { width: photoWidth, height: photoWidth / PHOTO_RATIO }

  return (
    <View style={[looks.frame, frame]}>
      <View style={fill}>
        {crop == null && <Photo photo={photo} />}
        {crop != null && (
          <CroppedImage
            photoRatio={readPhotoRatio(photo)}
            picture={<Photo photo={photo} />}
            style={fill}
            value={crop}
          />
        )}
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
    <View style={looks.chosen}>
      <ServicePicture height={64} service={service} width={80} />
      <View style={looks.chosenWords}>
        <Text numberOfLines={1} style={looks.chosenName}>
          {service.name}
        </Text>
        <Text style={looks.chosenLine}>
          {writeStory(words.client.lengthAndPrice, story)}
        </Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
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
  letterFrame: {
    backgroundColor: LETTER_GROUND,
  },
  letter: {
    color: design.primaryInk,
    fontWeight: '600',
    letterSpacing: -1,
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
