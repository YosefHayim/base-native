import { FeedbackScreen } from 'base-native/feedback-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/feedback-screen.json'
import { exampleApp } from '@/docs/example-app'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const refuseMessage = exampleApp.saysNo({
  field: 'message',
  message: copy.problem,
})

export default function FeedbackLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  let sendToTeam: typeof refuseMessage | typeof exampleApp.saysYes =
    exampleApp.saysYes

  if (state == 'wrong') {
    sendToTeam = refuseMessage
  }

  const screen = (
    <FeedbackScreen
      onClose={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onReviewInStore={exampleApp.opensAnotherScreen}
      onSend={sendToTeam}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  return screen
}
