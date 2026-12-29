import { useEffect, useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ImageViewer, type ViewerPicture } from 'touchmade/image-viewer'
import copy from '@/copy/image-viewer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/theme-document'

installThemeColors()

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

  const frameLook = pickThumbFrameLook(isCurrent)
  const address = { uri: picture.address }

  return (
    <Pressable
      accessibilityLabel={picture.label}
      accessibilityRole="button"
      onPress={handlePress}
      style={looks.thumb}
    >
      <View style={frameLook}>
        <Image
          accessibilityLabel={picture.label}
          resizeMode="cover"
          source={address}
          style={looks.thumbPicture}
        />
      </View>
      <Text style={looks.thumbLabel}>{picture.label}</Text>
    </Pressable>
  )
}

function pickThumbFrameLook(isCurrent: boolean) {
  if (isCurrent) {
    return [looks.thumbFrame, looks.thumbFrameCurrent]
  }

  return looks.thumbFrame
}

export function ImageViewerExamples() {
  const [isScreenOpen, setIsScreenOpen] = useState(false)
  const [screenPlace, setScreenPlace] = useState(0)
  const [isFrameOpen, setIsFrameOpen] = useState(true)
  const [framePlace, setFramePlace] = useState(secondPicturePlace)

  useEffect(installThemeColors, [])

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
    <ExampleBoard>
      <ExampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <ExampleCase api={copy.boardApi} name={copy.boardName} span="full">
          <View style={looks.board}>
            <View style={looks.thumbs}>{copy.pictures.map(showThumbnail)}</View>

            <ImageViewer
              entrance="none"
              open={isFrameOpen}
              labels={copy.labels}
              onOpenChange={handleFrameOpenChange}
              onIndexChange={handleFramePlaceChange}
              pictures={copy.pictures}
              index={framePlace}
              stage="frame"
            />

            <ImageViewer
              entrance="none"
              open={isScreenOpen}
              labels={copy.labels}
              onOpenChange={handleScreenOpenChange}
              onIndexChange={handleScreenPlaceChange}
              pictures={copy.pictures}
              index={screenPlace}
              stage="screen"
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  board: {
    alignSelf: 'stretch',
    width: '100%',
    gap: design.dialogGap,
  },
  thumbs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.buttonPaddingSmall,
  },
  thumb: {
    width: thumbSide,
    gap: design.captionGap,
  },
  thumbFrame: {
    width: thumbSide,
    height: thumbSide,
    borderRadius: design.radiusMedium,
    overflow: 'hidden',
    backgroundColor: design.secondary,
  },
  thumbFrameCurrent: {
    borderWidth: thumbBorderWidth,
    borderColor: design.primary,
  },
  thumbPicture: {
    width: '100%',
    height: '100%',
  },
  thumbLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
})
