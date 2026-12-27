import { LegalScreen } from 'base-native/legal-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/legal-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const LOOK_INSETS = { top: 47, bottom: 20 }

function leaveScreen() {}

export default function PrivacyLookRoute() {
  const { phone } = useLocalSearchParams<{ phone?: string }>()

  if (phone == '1') {
    return (
      <PhoneStage device="android">
        <LegalScreen
          {...copy.privacy}
          defaultVersion="short"
          onAsk={leaveScreen}
          onBack={leaveScreen}
        />
      </PhoneStage>
    )
  }

  return (
    <LegalScreen
      {...copy.privacy}
      defaultVersion="short"
      insets={LOOK_INSETS}
      onAsk={leaveScreen}
      onBack={leaveScreen}
    />
  )
}
