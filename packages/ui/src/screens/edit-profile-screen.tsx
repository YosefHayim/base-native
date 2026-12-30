import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { DrawnPerson } from '../people/people-description'
import type { EditProfileWords } from './edit-profile-screen-words'
import { PictureButton } from './picture-button'
import { ProfileFields, ProfileFormEnd } from './profile-form'
import { type ProfileFormProps, useProfileForm } from './profile-form-parts'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'

export type { DrawnPerson } from '../people/people-description'
export type { EditProfileWords } from './edit-profile-screen-words'
export type { EditedProfile } from './profile-form-parts'
export type { UserNameCheck } from './use-user-name-check'

interface EditProfileScreenProps {
  defaultProfile?: ProfileFormProps['defaultProfile']
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  aboutLength?: number
  words?: Partial<EditProfileWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onChoosePicture?: (() => void) | undefined
  onCheckUserName?: ProfileFormProps['onCheckUserName']
  onSave: ProfileFormProps['onSave']
  onBack?: (() => void) | undefined
}

export function EditProfileScreen({
  defaultProfile,
  picture,
  person,
  flyingPictureId,
  aboutLength,
  words: passedWords,
  insets,
  style,
  onChoosePicture,
  onCheckUserName,
  onSave,
  onBack,
}: EditProfileScreenProps) {
  // The picture, the fields and the buttons share what is typed.
  const form = useProfileForm({
    defaultProfile,
    aboutLength,
    words: passedWords,
    onCheckUserName,
    onSave,
    onBack,
  })

  // Each area below can be taken out: delete its lines.
  return (
    <ScreenFrame
      words={{ back: form.words.back }}
      footer={<ProfileFormEnd form={form} />}
      insets={insets}
      line={form.words.line}
      style={style}
      title={form.words.title}
      onBack={form.backAction}
    >
      <PictureButton
        flyingPictureId={flyingPictureId}
        name={form.drawnName}
        person={person}
        picture={picture}
        words={passedWords}
        onPress={onChoosePicture}
      />

      <ProfileFields form={form} />
    </ScreenFrame>
  )
}
