import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { AvatarDrawingFamily } from 'touchmade/avatar'
import { useDesign } from 'touchmade/design-provider'
import { FlyingPicture } from 'touchmade/flying-picture'
import { ImageViewer } from 'touchmade/image-viewer'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ScreenPicture } from 'touchmade/parts/screen-picture'
import { useScreenHeight } from 'touchmade/parts/use-screen-height'

import { type Person, pictureWords } from './messages-data'

interface PortraitScreenProps {
  person: Pick<Person, 'id' | 'name' | 'isGroup' | 'face'>
  // A photo of any size. Without it, the name gets its own drawing.
  picture?: ReactNode
  insets: ScreenInsets
  onBack: () => void
}

const LARGEST_SIDE = 300
const SMALLEST_SIDE = 80
// The bar above the photo, its name and the buttons below it.
const HEIGHT_OF_BARS = 168

// The photo of a person or a group, large and on black.
export function PortraitScreen({
  person,
  picture,
  insets,
  onBack,
}: PortraitScreenProps) {
  const design = useDesign()
  const { screen, height, measure } = useScreenHeight()
  const freeHeight = height - insets.top - insets.bottom - HEIGHT_OF_BARS
  let side = LARGEST_SIDE
  let drawing: AvatarDrawingFamily = 'people'

  if (person.isGroup) {
    drawing = 'forms'
  }

  if (height > 0) {
    side = Math.max(SMALLEST_SIDE, Math.min(LARGEST_SIDE, freeHeight))
  }

  return (
    <View
      ref={screen}
      onLayout={measure}
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: design.viewerBackground,
        },
      ]}
    >
      <ImageViewer
        defaultOpen={true}
        entrance="none"
        words={pictureWords}
        pictures={[
          {
            address: '',
            label: person.name,
            drawing: (
              <View style={styles.middle}>
                <FlyingPicture id={person.id} side={side}>
                  <ScreenPicture
                    drawing={drawing}
                    name={person.name}
                    person={person.face}
                    picture={picture}
                    side={side}
                  />
                </FlyingPicture>
              </View>
            ),
          },
        ]}
        stage="parent"
        onOpenChange={onBack}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
