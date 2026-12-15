import { ImageViewer, type ViewerPicture } from 'base-native/image-viewer'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/image-viewer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const secondPicturePlace = 1
const thumbSide = 96
const thumbBorderWidth = 2

interface ThumbnailPressProps {
  picture: ViewerPicture
  place: number
  isCurrent: boolean
  onOpenPicture: (place: number) => void
}

function ThumbnailPress({
  picture,
  place,
  isCurrent,
  onOpenPicture,
}: ThumbnailPressProps) {
  function handlePress() {
    onOpenPicture(place)
  }

  const thumbLook = pickThumbLook(isCurrent)
  const address = { uri: picture.address }

  return (
    <Pressable
      accessibilityLabel={picture.label}
      accessibilityRole="button"
      onPress={handlePress}
      style={thumbLook}
    >
      <Image
        accessibilityLabel={picture.label}
        resizeMode="cover"
        source={address}
        style={looks.thumbPicture}
      />
      <Text style={looks.thumbLabel}>{picture.label}</Text>
    </Pressable>
  )
}

function pickThumbLook(isCurrent: boolean) {
  if (isCurrent) {
    return [looks.thumb, looks.thumbCurrent]
  }

  return looks.thumb
}

export function ImageViewerPreview() {
  const [isScreenOpen, setIsScreenOpen] = useState(false)
  const [screenPlace, setScreenPlace] = useState(0)
  const [isFrameOpen, setIsFrameOpen] = useState(true)
  const [framePlace, setFramePlace] = useState(secondPicturePlace)

  function handleOpenPicture(nextPlace: number) {
    setScreenPlace(nextPlace)
    setIsScreenOpen(true)
  }

  function handleScreenOpenChange(nextOpen: boolean) {
    setIsScreenOpen(nextOpen)
  }

  function handleScreenPlaceChange(nextPlace: number) {
    setScreenPlace(nextPlace)
  }

  function handleFrameOpenChange(nextOpen: boolean) {
    setIsFrameOpen(nextOpen)
  }

  function handleFramePlaceChange(nextPlace: number) {
    setFramePlace(nextPlace)
  }

  function showThumbnail(picture: ViewerPicture, place: number) {
    const isCurrent = isFrameOpen && place == framePlace

    return (
      <ThumbnailPress
        isCurrent={isCurrent}
        key={picture.label}
        onOpenPicture={handleOpenPicture}
        picture={picture}
        place={place}
      />
    )
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <SampleCase api={copy.boardApi} name={copy.boardName} span="full">
          <View style={looks.board}>
            <View style={looks.thumbs}>{copy.pictures.map(showThumbnail)}</View>

            <ImageViewer
              entrance="none"
              isOpen={isFrameOpen}
              labels={copy.labels}
              onOpenChange={handleFrameOpenChange}
              onPlaceChange={handleFramePlaceChange}
              pictures={copy.pictures}
              place={framePlace}
              stage="frame"
            />

            <ImageViewer
              entrance="none"
              isOpen={isScreenOpen}
              labels={copy.labels}
              onOpenChange={handleScreenOpenChange}
              onPlaceChange={handleScreenPlaceChange}
              pictures={copy.pictures}
              place={screenPlace}
              stage="screen"
            />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  board: {
    alignSelf: 'stretch',
    width: '100%',
    gap: theme.dialogGap,
  },
  thumbs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.buttonPaddingSmall,
  },
  thumb: {
    width: thumbSide,
    gap: theme.captionGap,
  },
  thumbCurrent: {
    borderWidth: thumbBorderWidth,
    borderColor: theme.primary,
    borderRadius: theme.radiusMedium,
    padding: theme.captionGap,
  },
  thumbPicture: {
    width: thumbSide,
    height: thumbSide,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  thumbLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})
