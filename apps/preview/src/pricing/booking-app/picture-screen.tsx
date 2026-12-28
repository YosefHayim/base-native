import { type ChangeEvent, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { ImageCropper } from 'touchmade/image-cropper'
import type { ImageCrop } from 'touchmade/image-cropper-crop'
import words from '@/copy/pricing.json'
import { pickPlace } from '@/pricing/pick-place'
import { paintedPhotos, type ServicePhoto } from './salon'
import { AppPage } from './screen-parts'
import {
  LETTER_GROUND,
  PHOTO_RATIO,
  Photo,
  readPhotoRatio,
} from './service-picture'
import type { AppScreenProps } from './story'

const copy = words.owner
const NO_COLOR = 'transparent'

// The owner takes a photo, moves it in the frame, and every client sees it.
export function PictureOfService(props: AppScreenProps) {
  return <PictureEditor key={props.story.editedPlace} {...props} />
}

function PictureEditor({ story, onStep, onNext, onBack }: AppScreenProps) {
  const service = pickPlace(story.services, story.editedPlace)
  const [photo, setPhoto] = useState(service.picture?.photo ?? null)
  const [crop, setCrop] = useState<ImageCrop | null>(
    service.picture?.crop ?? null,
  )

  const fileField = useRef<HTMLInputElement>(null)

  function choosePhoto(chosenPhoto: ServicePhoto | null) {
    setPhoto(chosenPhoto)
    setCrop(null)
  }

  // The photo stays in this browser. It is shown, not sent.
  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (file == null) {
      return
    }

    const address = URL.createObjectURL(file)
    const image = new Image()

    image.onload = function takePhoto() {
      const ratio = image.naturalWidth / image.naturalHeight

      choosePhoto({ kind: 'own', address, ratio })
    }

    image.src = address
  }

  function handleSave() {
    if (photo == null) {
      onStep({
        kind: 'picture changed',
        place: story.editedPlace,
        picture: null,
      })
    }

    if (photo != null) {
      onStep({
        kind: 'picture changed',
        place: story.editedPlace,
        picture: { photo, crop },
      })
    }

    onNext()
  }

  let line = copy.pictureLine
  let saveLabel = copy.pictureSave

  if (photo == null) {
    line = copy.pictureNoneLine
    saveLabel = copy.pictureNoneSave
  }

  return (
    <AppPage
      footer={<Button entrance="none" label={saveLabel} onPress={handleSave} />}
      line={line}
      title={service.name}
      onBack={onBack}
    >
      {photo != null && (
        <ImageCropper
          key={writePhotoKey(photo)}
          photoRatio={readPhotoRatio(photo)}
          picture={<Photo photo={photo} />}
          ratio={PHOTO_RATIO}
          tools={false}
          onValueChange={setCrop}
          {...(crop != null && { value: crop })}
        />
      )}
      {photo == null && (
        <View style={looks.empty}>
          <Text style={looks.letter}>{service.name.slice(0, 1)}</Text>
        </View>
      )}

      <View style={looks.photos}>
        <Pressable
          accessibilityLabel={copy.pictureOwn}
          accessibilityRole="button"
          style={[looks.choice, looks.add]}
          onPress={function openFiles() {
            fileField.current?.click()
          }}
        >
          <Icon color={design.primaryInk} height={24} name="plus" width={24} />
        </Pressable>

        {paintedPhotos.map(function showPhoto(name) {
          const isChosen = photo?.kind == 'painted' && photo.name == name

          return (
            <Pressable
              key={name}
              accessibilityLabel={copy.photoNames[name]}
              accessibilityRole="button"
              accessibilityState={{ selected: isChosen }}
              style={[looks.choice, isChosen && looks.chosen]}
              onPress={function takePainted() {
                choosePhoto({ kind: 'painted', name })
              }}
            >
              <View style={looks.choicePhoto}>
                <Photo photo={{ kind: 'painted', name }} />
              </View>
            </Pressable>
          )
        })}

        <Pressable
          accessibilityLabel={copy.pictureRemove}
          accessibilityRole="button"
          disabled={photo == null}
          style={[looks.choice, looks.remove, photo == null && looks.off]}
          onPress={function removePhoto() {
            choosePhoto(null)
          }}
        >
          <Icon
            color={design.mutedForeground}
            height={22}
            name="delete"
            width={22}
          />
        </Pressable>
      </View>

      <input
        ref={fileField}
        accept="image/*"
        aria-label={copy.pictureOwn}
        hidden={true}
        type="file"
        onChange={handleFile}
      />
    </AppPage>
  )
}

function writePhotoKey(photo: ServicePhoto) {
  if (photo.kind == 'own') {
    return photo.address
  }

  return photo.name
}

const looks = StyleSheet.create({
  empty: {
    height: 226,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: LETTER_GROUND,
  },
  letter: {
    color: design.primaryInk,
    fontSize: 72,
    fontWeight: '600',
    letterSpacing: -2,
    lineHeight: 84,
  },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    width: 64,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    borderWidth: 2,
    borderColor: NO_COLOR,
    borderRadius: 15,
    borderCurve: 'continuous',
  },
  chosen: {
    borderColor: design.primaryInk,
  },
  choicePhoto: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  add: {
    borderWidth: 1,
    borderColor: design.primaryInk,
    borderStyle: 'dashed',
  },
  remove: {
    borderWidth: 1,
    borderColor: design.border,
  },
  off: {
    opacity: 0.4,
  },
})
