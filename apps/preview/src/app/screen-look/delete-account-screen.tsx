import { DeleteAccountScreen } from 'base-native/delete-account-screen'
import { DirectionProvider } from 'base-native/direction'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/delete-account-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

const reasons = [
  {
    id: 'emails',
    label: copy.tooManyEmails,
    instead: { label: copy.lessEmails, onPress: leaveScreen },
  },
  ...copy.otherReasons,
]

export default function DeleteAccountLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  async function deleteAccount() {
    await new Promise(function wait(finish) {
      if (state != 'waiting') {
        setTimeout(finish, 900)
      }
    })

    if (state == 'wrong') {
      return { message: copy.problem }
    }

    return undefined
  }

  const screen = (
    <DeleteAccountScreen
      goneOn={new Date(copy.goneOn)}
      locale="en-GB"
      losses={copy.losses}
      reasons={reasons}
      onBack={leaveScreen}
      onDelete={deleteAccount}
      onDone={leaveScreen}
      onExport={leaveScreen}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (state == 'rtl') {
    return <DirectionProvider direction="rtl">{screen}</DirectionProvider>
  }

  return screen
}
