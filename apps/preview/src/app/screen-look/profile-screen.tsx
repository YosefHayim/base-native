import { DirectionProvider } from 'base-native/direction'
import { ProfileScreen } from 'base-native/profile-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/profile-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { ProfileExample } from '@/docs/profile-example'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

const insets = { top: 47, bottom: 20 }

export default function ProfileLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()
  const { height } = useWindowDimensions()

  if (phone == '1') {
    return (
      <PhoneStage device="iphone">
        <ProfileExample />
      </PhoneStage>
    )
  }

  if (state == 'new') {
    return (
      <ProfileScreen
        insets={insets}
        person={copy.newPerson}
        onBack={leaveScreen}
        onEdit={leaveScreen}
      />
    )
  }

  if (state == 'german') {
    return (
      <ProfileExample
        insets={insets}
        person={{ ...copy.person, name: copy.longName }}
        words={copy.german}
      />
    )
  }

  if (state == 'hebrew') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        <ProfileExample insets={insets} />
      </DirectionProvider>
    )
  }

  return <ProfileExample insets={insets} />
}
