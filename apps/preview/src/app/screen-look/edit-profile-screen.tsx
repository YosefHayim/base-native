import { DirectionProvider } from 'base-native/direction'
import { EditProfileScreen } from 'base-native/edit-profile-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/edit-profile-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

async function waitLikeANetwork() {
  await new Promise(function wait(finish) {
    setTimeout(finish, 300)
  })
}

async function checkUserName(userName: string) {
  await waitLikeANetwork()

  return {
    isFree: copy.takenUserNames.includes(userName) == false,
    ideas: copy.ideas,
  }
}

export default function EditProfileLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()
  const { height } = useWindowDimensions()

  let words = {}
  let insets = { top: 47, bottom: 20 }

  // The phone already stands below its own clock.
  if (phone == '1') {
    insets = { top: 0, bottom: 20 }
  }

  if (state == 'german') {
    words = copy.german
  }

  if (state == 'hebrew') {
    words = copy.hebrew
  }

  async function save() {
    if (state == 'waiting') {
      await new Promise(function wait() {})
    }

    if (state == 'failed') {
      throw new Error('Network request failed')
    }
  }

  if (state == 'new') {
    return (
      <EditProfileScreen
        insets={insets}
        words={copy.finishing}
        onCheckUserName={checkUserName}
        onChoosePicture={leaveScreen}
        onSave={save}
      />
    )
  }

  const screen = (
    <EditProfileScreen
      defaultProfile={copy.profile}
      insets={insets}
      words={words}
      onBack={leaveScreen}
      onCheckUserName={checkUserName}
      onChoosePicture={leaveScreen}
      onSave={save}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (state == 'hebrew') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        {screen}
      </DirectionProvider>
    )
  }

  return screen
}
