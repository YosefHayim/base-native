import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { AvatarDrawingFamily } from 'touchmade/avatar'
import { useDesign } from 'touchmade/design-provider'
import { FlyingPicture } from 'touchmade/flying-picture'
import { ImageViewer } from 'touchmade/image-viewer'
import type { ScreenInsets } from 'touchmade/screen-frame'
import { ScreenPicture } from 'touchmade/screen-picture'

import { type Person, pictureWords } from './messages-data'

interface PortraitScreenProps {
  person: Pick<Person, 'id' | 'name' | 'isGroup' | 'face'>
  // A photo of any size. Without it, the name gets its own drawing.
  picture?: ReactNode
  insets: ScreenInsets
  onBack: () => void
}

const PORTRAIT_SIDE = 300

// The photo of a person or a group, large and on black.
export function PortraitScreen({
  person,
  picture,
  insets,
  onBack,
}: PortraitScreenProps) {
  const design = useDesign()
  let drawing: AvatarDrawingFamily = 'people'

  if (person.isGroup) {
    drawing = 'forms'
  }

  return (
    <View
      style={[
        looks.screen,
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
        labels={pictureWords}
        pictures={[
          {
            address: '',
            label: person.name,
            drawing: (
              <View style={looks.middle}>
                <FlyingPicture id={person.id} side={PORTRAIT_SIDE}>
                  <ScreenPicture
                    drawing={drawing}
                    name={person.name}
                    person={person.face}
                    picture={picture}
                    side={PORTRAIT_SIDE}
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

const looks = StyleSheet.create({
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
