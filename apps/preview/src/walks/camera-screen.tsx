import { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CameraCapture } from 'touchmade/camera-capture'
import { useDesign } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'

import type { FileFacts } from './file-rules'
import { cameraProblemWords, messagesWords } from './messages-data'
import { type CameraSide, useLiveCamera } from './use-live-camera'

interface CameraScreenProps {
  insets: ScreenInsets
  onPhoto: (photo: FileFacts) => void
  onChooseInstead: () => void
  onBack: () => void
}

const onlyPhotos = [{ id: 'photo', label: messagesWords.photo }]

// Takes one photo. When the camera can't start, it says why and offers a photo
// that is already there.
export function CameraScreen({
  insets,
  onPhoto,
  onChooseInstead,
  onBack,
}: CameraScreenProps) {
  const design = useDesign()
  const [side, setSide] = useState<CameraSide>('user')
  const { status, picture, takePhoto, tryAgain } = useLiveCamera(side)
  // Pressed twice, it still takes one photo.
  const isTaking = useRef(false)

  if (status != 'asking' && status != 'ready') {
    const { title, line } = cameraProblemWords[status]

    return (
      <ScreenFrame
        backSign="close"
        footer={
          <>
            <ScreenButton
              label={messagesWords.chooseInstead}
              onPress={onChooseInstead}
            />
            {status != 'unsupported' && (
              <ScreenButton
                label={messagesWords.tryAgain}
                variant="quiet"
                onPress={tryAgain}
              />
            )}
          </>
        }
        insets={insets}
        line={line}
        picture={<Icon height={40} name="camera" width={40} />}
        title={title}
        onBack={onBack}
      />
    )
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: design.viewerBackground,
        },
      ]}
    >
      <CameraCapture
        disabled={status == 'asking'}
        entrance="none"
        modes={onlyPhotos}
        style={styles.camera}
        zoomSteps={[]}
        onCapture={async function capture() {
          if (isTaking.current) {
            return
          }

          isTaking.current = true

          const photo = await takePhoto()

          if (photo == null) {
            isTaking.current = false
            return
          }

          onPhoto(photo)
        }}
        onFlip={function flip() {
          if (side == 'user') {
            setSide('environment')
            return
          }

          setSide('user')
        }}
      >
        {picture}
      </CameraCapture>

      <View style={styles.foot}>
        <ScreenButton
          label={messagesWords.close}
          variant="outline"
          onPress={onBack}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
  },
  camera: {
    flex: 1,
    minHeight: 0,
    borderRadius: 0,
  },
  foot: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 320,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
})
