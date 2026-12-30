import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { useVibration } from '../design/design-provider'
import type { CopyForApp } from '../device/copy-text'
import { useBackButton } from '../hooks/use-back-button'
import {
  type ScreenAnswer,
  type ScreenProblem,
  useScreenSend,
} from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { PictureCover } from './identity-check-cover'
import type { ScreenInsets } from './screen-insets'
import {
  findStepBefore,
  listTwoFactorWays,
  pickStepAfterCheck,
  type TwoFactorStep,
  type TwoFactorWay,
} from './two-factor-rules'
import {
  CodePage,
  DonePage,
  KeyPage,
  PhonePage,
  RecoveryPage,
  type SaveRecoveryCodes,
  type TwoFactorKey,
  WaysPage,
} from './two-factor-screen-pages'
import {
  englishTwoFactorScreenWords,
  type TwoFactorWords,
} from './two-factor-screen-words'

export type { TwoFactorWay } from './two-factor-rules'
export type { TwoFactorKey } from './two-factor-screen-pages'
export type { TwoFactorWords } from './two-factor-screen-words'

// What your server gives back once the second step is on.
export interface TwoFactorOn {
  // Each one works once. An empty list leaves that step out.
  recoveryCodes: readonly string[]
}

export interface TwoFactorCheck {
  way: 'app' | 'text'
  code: string
}

interface TwoFactorScreenProps {
  // Whose account it is, such as noa.levi@example.com.
  account: string
  status?: 'ready' | 'offline'
  // Opens the phone's own window. Without it there is no passkey to choose.
  onPasskey?: (() => Promise<TwoFactorOn | ScreenProblem>) | undefined
  // Your server makes the key. The screen shows it and forgets it, and never
  // sends or stores it.
  onMakeKey?: (() => Promise<TwoFactorKey | ScreenProblem>) | undefined
  // Opens the address of the key, with Linking.openURL.
  onOpenApp?: ((address: string) => void) | undefined
  onSendText?:
    | ((phone: string) => ScreenAnswer | Promise<ScreenAnswer>)
    | undefined
  onCheckCode: (check: TwoFactorCheck) => Promise<TwoFactorOn | ScreenProblem>
  // A phone has no clipboard without a package, so the app copies. Without it
  // a phone shows no copy buttons. A browser copies by itself.
  onCopy?: CopyForApp | undefined
  onSaveCodes?: SaveRecoveryCodes | undefined
  onDone: () => void
  // Leaves the screen.
  onBack?: (() => void) | undefined
  codeLength?: number
  defaultPhone?: string
  // Such as IL, for the number of a phone.
  defaultCountry?: string
  // Off when the screen stands inside another page.
  autoFocus?: boolean
  words?: Partial<TwoFactorWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const FEWEST_PHONE_SIGNS = 8
const NO_CODES: readonly string[] = []

export function TwoFactorScreen({
  account,
  status = 'ready',
  onPasskey,
  onMakeKey,
  onOpenApp,
  onSendText,
  onCheckCode,
  onCopy,
  onSaveCodes,
  onDone,
  onBack,
  codeLength = 6,
  defaultPhone = '',
  defaultCountry = 'US',
  autoFocus = true,
  words: passedWords,
  insets,
  style,
}: TwoFactorScreenProps) {
  const words = useWords(
    'twoFactorScreen',
    englishTwoFactorScreenWords,
    passedWords,
  )
  const vibrate = useVibration()
  const [step, setStep] = useState<TwoFactorStep>('ways')
  const [movement, setMovement] = useState<EntrancePreset>('none')
  const [way, setWay] = useState<TwoFactorWay | null>(null)
  const [secret, setSecret] = useState<TwoFactorKey | null>(null)
  const [phone, setPhone] = useState(defaultPhone)
  const [code, setCode] = useState('')
  const [wrongCount, setWrongCount] = useState(0)
  const [recoveryCodes, setRecoveryCodes] = useState(NO_CODES)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const stepBefore = findStepBefore(step, way)
  let leave = onBack

  if (stepBefore != null) {
    leave = goBack
  }

  useBackButton(stepBefore != null, goBack)

  function goTo(nextStep: TwoFactorStep, nextMovement: EntrancePreset) {
    clearProblem()
    setCode('')
    setMovement(nextMovement)
    setStep(nextStep)
  }

  function goBack() {
    // An answer that is on its way would open the wrong step.
    if (stepBefore != null && isSending == false) {
      setWrongCount(0)
      goTo(stepBefore, 'slide-start')
    }
  }

  function chooseWay(nextWay: TwoFactorWay) {
    setWay(nextWay)
    // A passkey that was closed twice says nothing about the clock.
    setWrongCount(0)

    switch (nextWay) {
      case 'passkey':
        if (onPasskey != null) {
          turnOn(onPasskey)
        }
        break

      case 'app':
        goTo('app', 'slide-end')
        makeKey()
        break

      case 'text':
        goTo('phone', 'slide-end')
        break
    }
  }

  // Coming back finds the same key, so an app that has it already still works.
  function makeKey() {
    if (secret != null || onMakeKey == null) {
      return
    }

    send(async function askForKey() {
      const answer = await onMakeKey()

      if ('message' in answer) {
        return answer
      }

      setSecret(answer)

      return undefined
    })
  }

  function sendText(onSent: () => void) {
    if (phone.length < FEWEST_PHONE_SIGNS) {
      setProblem({ message: words.phoneIncomplete })
      return
    }

    send(async function askForText() {
      const foundProblem = await onSendText?.(phone)

      if (foundProblem == null) {
        onSent()
      }

      return foundProblem
    })
  }

  function turnOn(askApp: () => Promise<TwoFactorOn | ScreenProblem>) {
    send(async function askForStep() {
      const answer = await askApp()

      if ('message' in answer) {
        vibrate('warning')
        setCode('')
        setWrongCount(function addOne(countBefore) {
          return countBefore + 1
        })

        return answer
      }

      vibrate('success')
      setSecret(null)
      setRecoveryCodes(answer.recoveryCodes)
      goTo(pickStepAfterCheck(answer.recoveryCodes), 'slide-end')

      return undefined
    })
  }

  function checkCode(typedCode: string) {
    if (typedCode.length < codeLength) {
      setProblem({ message: words.codeIncomplete })
      return
    }

    if (way != 'app' && way != 'text') {
      return
    }

    turnOn(function askApp() {
      return onCheckCode({ way, code: typedCode })
    })
  }

  function typeCode(typedCode: string) {
    clearProblem()
    setCode(typedCode)
  }

  const page = {
    words,
    insets,
    problem: problem?.message,
    isSending,
    onBack: leave,
  }

  function pickPage(): ReactNode {
    switch (step) {
      case 'ways':
        return (
          <WaysPage
            {...page}
            account={account}
            offline={status == 'offline'}
            waitingWay={way}
            ways={listTwoFactorWays({
              passkey: onPasskey != null,
              app: onMakeKey != null,
              text: onSendText != null,
            })}
            onChoose={chooseWay}
          />
        )

      case 'app':
        return (
          <KeyPage
            {...page}
            secret={secret}
            onCopy={onCopy}
            onNext={function goToCode() {
              goTo('code', 'slide-end')
            }}
            onOpenApp={onOpenApp}
            onRetry={makeKey}
          />
        )

      case 'phone':
        return (
          <PhonePage
            {...page}
            defaultCountry={defaultCountry}
            phone={phone}
            onPhoneChange={function changePhone(nextPhone) {
              clearProblem()
              setPhone(nextPhone)
            }}
            onSend={function sendFirstText() {
              sendText(function goToCode() {
                goTo('code', 'slide-end')
              })
            }}
          />
        )

      case 'code':
        return (
          <CodePage
            {...page}
            autoFocus={autoFocus}
            code={code}
            codeLength={codeLength}
            phone={phone}
            way={way}
            wrongCount={wrongCount}
            onCheck={checkCode}
            onOtherPhone={goBack}
            onResend={sendText}
            onType={typeCode}
          />
        )

      case 'recovery':
        return (
          <RecoveryPage
            codes={recoveryCodes}
            insets={insets}
            words={words}
            onCopy={onCopy}
            onNext={function finish() {
              setRecoveryCodes(NO_CODES)
              goTo('done', 'slide-end')
            }}
            onSave={onSaveCodes}
          />
        )

      case 'done':
        return (
          <DonePage
            insets={insets}
            phone={phone}
            way={way}
            words={words}
            onDone={onDone}
          />
        )
    }
  }

  return (
    <View style={[styles.whole, style]}>
      <Entrance key={step} preset={movement} style={styles.whole}>
        {pickPage()}
      </Entrance>

      {/* Keeps the key and the codes out of the list of open apps. */}
      <PictureCover />
    </View>
  )
}

const styles = StyleSheet.create({
  whole: {
    flex: 1,
  },
})
