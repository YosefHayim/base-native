import { type ReactNode, useEffect } from 'react'
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    askPermissionScreen: AskPermissionWords
  }
}

export interface AskPermissionWords extends Pick<SharedWords, 'back'> {
  // Apple wants "Continue" or "Next" here and never "Allow".
  goOn: string
  next: string
  later: string
  blocked: string
  openSettings: string
  goWithout: string
  failed: string
}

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

interface SettingsStepsProps {
  title: string
  steps: readonly string[]
}

const englishWords = {
  goOn: 'Continue',
  next: 'Your phone asks next. You can change it later.',
  later: 'Not now',
  blocked: "It's off for this app. To turn it on in Settings:",
  openSettings: 'Open Settings',
  goWithout: 'Go on without it',
  failed: "Your phone didn't ask. Try again.",
}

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
  settingsSteps = [],
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
  backSign = 'back',
}: AskPermissionScreenProps) {
  const words = useWords('askPermissionScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const { isSending, problem, send } = useScreenSend(words.failed)
  const canBeLeft = permission == 'notifications'
  let goBack: (() => void) | undefined

  if (canBeLeft) {
    goBack = onBack
  }

  useEffect(
    function speakTheProblem() {
      // The other systems read a changed message by themselves.
      if (problem != null && Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function askThePhone() {
    send(onAllow)
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      backSign={backSign}
      footer={
        <View>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={styles.problem}>{problem.message}</Text>
            )}
          </View>

          {blocked == false && problem == null && (
            <Text style={styles.next}>{words.next}</Text>
          )}

          {blocked == false && (
            <ScreenButton
              isWaiting={isSending}
              label={words.goOn}
              onPress={askThePhone}
            />
          )}

          {blocked && onOpenSettings != null && (
            <ScreenButton label={words.openSettings} onPress={onOpenSettings} />
          )}

          {blocked && onGoWithout != null && (
            <ScreenButton
              label={words.goWithout}
              variant="quiet"
              onPress={onGoWithout}
            />
          )}

          {canBeLeft && blocked == false && onLater != null && (
            <ScreenButton
              disabled={isSending}
              label={words.later}
              variant="quiet"
              onPress={onLater}
            />
          )}
        </View>
      }
      insets={insets}
      line={line}
      picture={picture}
      style={style}
      title={title}
      onBack={goBack}
    >
      {blocked && <SettingsSteps steps={settingsSteps} title={words.blocked} />}

      {blocked == false && example}
    </ScreenFrame>
  )
}

function SettingsSteps({ title, steps }: SettingsStepsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.steps}>
      <Text style={styles.stepsTitle}>{title}</Text>

      {[...steps.entries()].map(function showStep([position, step]) {
        return (
          <View accessible={true} key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{position + 1}</Text>
            <Text style={styles.stepWords}>{step}</Text>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
    },
    next: {
      paddingBottom: 12,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    steps: {
      gap: 4,
    },
    stepsTitle: {
      paddingBottom: 8,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 23,
    },
    step: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    stepNumber: {
      minWidth: 12,
      color: design.mutedForeground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
    },
    stepWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 23,
    },
  })

  return styles
}

prepareStyles(createStyles)
