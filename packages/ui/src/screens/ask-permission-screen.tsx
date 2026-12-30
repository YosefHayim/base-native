import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { ScreenAnswer } from '../hooks/use-screen-send'
import {
  type AskPermissionWords,
  useAskPermissionWords,
} from './ask-permission-screen-words'
import { PermissionButtons } from './permission-buttons'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { SettingsSteps } from './settings-steps'

export type { AskPermissionWords } from './ask-permission-screen-words'

interface SharedProps {
  // What people get, in your own words: "Know when your kiln is cool".
  title: string
  line: string
  // The real thing they get, such as NotificationWeek or a map.
  example?: ReactNode
  // Opens the phone's own question. Your app shows the next screen after it.
  onAllow: () => ScreenAnswer | Promise<ScreenAnswer>
  // The person said no before, so the phone doesn't ask again.
  blocked?: boolean
  onOpenSettings?: (() => void) | undefined
  // Only shows when it is blocked, so nobody is stuck on this screen.
  onGoWithout?: (() => void) | undefined
  // The way to the switch, one press each: "Notifications", "Kiln".
  settingsSteps?: readonly string[]
  words?: Partial<AskPermissionWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
}

interface AskNotificationsProps extends SharedProps {
  permission: 'notifications'
  onLater?: (() => void) | undefined
  onBack?: (() => void) | undefined
  backSign?: 'back' | 'close'
}

// Apple rejects apps that offer a way around the phone's question for these,
// so there is only one button.
interface AskPrivateThingProps extends SharedProps {
  permission:
    | 'calendar'
    | 'camera'
    | 'contacts'
    | 'location'
    | 'microphone'
    | 'photos'
    | 'tracking'
  onLater?: never
  onBack?: never
  backSign?: never
}

type AskPermissionScreenProps = AskNotificationsProps | AskPrivateThingProps

export function AskPermissionScreen({
  permission,
  title,
  line,
  example,
  onAllow,
  onLater,
  blocked = false,
  onOpenSettings,
  onGoWithout,
  settingsSteps,
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
  backSign = 'back',
}: AskPermissionScreenProps) {
  const words = useAskPermissionWords(passedWords)
  let goBack: (() => void) | undefined
  let decideLater: (() => void) | undefined

  if (permission == 'notifications') {
    goBack = onBack
    decideLater = onLater
  }

  // Each area below is its own element. To take one out, delete it.
  return (
    <ScreenFrame
      words={{ back: words.back }}
      backSign={backSign}
      footer={
        <PermissionButtons
          blocked={blocked}
          words={passedWords}
          onAllow={onAllow}
          onGoWithout={onGoWithout}
          onLater={decideLater}
          onOpenSettings={onOpenSettings}
        />
      }
      insets={insets}
      line={line}
      picture={picture}
      style={style}
      title={title}
      onBack={goBack}
    >
      {blocked && (
        <SettingsSteps steps={settingsSteps ?? []} words={passedWords} />
      )}

      {blocked == false && example}
    </ScreenFrame>
  )
}
