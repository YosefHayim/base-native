import { type ReactNode, useRef, useState } from 'react'
import {
  ActivityIndicator,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import type { CopyForApp } from '../../device/copy-text'
import { PhoneField } from '../../fields/phone-field/phone-field'
import { Icon, type IconName } from '../../icons/icon/icon'
import { doneScene } from '../../illustrations/illustration/done'
import { Text } from '../../words-and-labels/text/text'
import { keepCodeDigits } from '../email-code-digits'
import { EmailCodeField } from '../email-code-field'
import { OrderPicture, ProblemLine } from '../order-screen-parts'
import { ScreenButton } from '../screen-button'
import { ScreenChoices } from '../screen-choices'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { ScreenOfflineNote } from '../screen-offline-note'
import { ScreenRow, ScreenRowGroup } from '../screen-row'
import { ScreenSendAgain } from '../screen-send-again'
import { mayBeTheClock, type TwoFactorWay } from '../two-factor-rules'
import { useResendWait } from '../use-resend-wait'
import { KeyPlate, KeySquare } from './key'
import type { TwoFactorWords } from './words'

export interface TwoFactorKey {
  // What the square holds: otpauth://totp/…
  address: string
  // The same key as letters, to copy or to type.
  key: string
}

interface PageProps {
  words: TwoFactorWords
  insets: ScreenInsets | undefined
  problem: string | undefined
  isSending: boolean
  onBack: (() => void) | undefined
}

const WAY_ICONS: Record<TwoFactorWay, IconName> = {
  passkey: 'fingerprint',
  app: 'mobile',
  text: 'comment',
}

interface WaysPageProps extends PageProps {
  account: string
  ways: readonly TwoFactorWay[]
  offline: boolean
  // The one that was pressed and still waits for the phone.
  waitingWay: TwoFactorWay | null
  onChoose: (way: TwoFactorWay) => void
}

export function WaysPage({
  words,
  insets,
  problem,
  isSending,
  onBack,
  account,
  ways,
  offline,
  waitingWay,
  onChoose,
}: WaysPageProps) {
  const design = useDesign()

  const wayWords = {
    passkey: { title: words.passkey, line: words.passkeyLine },
    app: { title: words.app, line: words.appLine },
    text: { title: words.text, line: words.textLine },
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      insets={insets}
      line={words.line.replace('{account}', account)}
      title={words.title}
      onBack={onBack}
    >
      {offline && <ScreenOfflineNote words={words.offline} />}

      <ScreenRowGroup>
        {ways.map(function showWay(way) {
          const isWaiting = isSending && way == waitingWay

          return (
            <ScreenRow
              disabled={offline || (isSending && isWaiting == false)}
              end={isWaiting && <ActivityIndicator color={design.foreground} />}
              key={way}
              line={wayWords[way].line}
              sign={
                <Icon
                  color={design.foreground}
                  height={24}
                  name={WAY_ICONS[way]}
                  width={24}
                />
              }
              title={wayWords[way].title}
              onPress={function choose() {
                onChoose(way)
              }}
            />
          )
        })}
      </ScreenRowGroup>

      <Problem message={problem} />
    </ScreenFrame>
  )
}

type AppPlace = 'this-phone' | 'other-device'

interface KeyPageProps extends PageProps {
  secret: TwoFactorKey | null
  onRetry: () => void
  onOpenApp: ((address: string) => void) | undefined
  onCopy: CopyForApp | undefined
  onNext: () => void
}

// A phone can't scan its own screen, so it first asks where the app is.
export function KeyPage({
  words,
  insets,
  problem,
  isSending,
  onBack,
  secret,
  onRetry,
  onOpenApp,
  onCopy,
  onNext,
}: KeyPageProps) {
  const styles = useStyles(createStyles)
  const [place, setPlace] = useState<AppPlace>('this-phone')
  const isOnThisPhone = place == 'this-phone'
  let keyLabel = words.keyThere
  let shownPart: ReactNode = null

  if (isOnThisPhone) {
    keyLabel = words.keyHere
  }

  if (isOnThisPhone == false) {
    shownPart = <KeySquare address={secret?.address ?? null} words={words} />
  }

  if (isOnThisPhone && onOpenApp != null) {
    shownPart = (
      <ScreenButton
        disabled={secret == null}
        label={words.openApp}
        variant="outline"
        onPress={function openApp() {
          if (secret != null) {
            onOpenApp(secret.address)
          }
        }}
      />
    )
  }

  function choosePlace(nextPlace: string) {
    if (nextPlace == 'this-phone' || nextPlace == 'other-device') {
      setPlace(nextPlace)
    }
  }

  const canRetry = secret == null && isSending == false

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <>
          {canRetry && (
            <ScreenButton label={words.tryAgain} onPress={onRetry} />
          )}
          {canRetry == false && (
            <ScreenButton
              disabled={secret == null}
              label={words.added}
              onPress={onNext}
            />
          )}
        </>
      }
      insets={insets}
      line={words.addLine}
      title={words.addTitle}
      onBack={onBack}
    >
      <Problem message={problem} />

      {canRetry == false && (
        <>
          <ScreenChoices
            choices={[
              { id: 'this-phone', label: words.thisPhone },
              { id: 'other-device', label: words.otherDevice },
            ]}
            chosenId={place}
            label={words.place}
            onChoose={choosePlace}
          />

          <View key={place} style={styles.keyParts}>
            {shownPart}
            <KeyPlate
              keyText={secret?.key ?? null}
              label={keyLabel}
              words={words}
              onCopy={onCopy}
            />
          </View>
        </>
      )}
    </ScreenFrame>
  )
}

interface PhonePageProps extends PageProps {
  phone: string
  defaultCountry: string
  onPhoneChange: (phone: string) => void
  onSend: () => void
}

export function PhonePage({
  words,
  insets,
  problem,
  isSending,
  onBack,
  phone,
  defaultCountry,
  onPhoneChange,
  onSend,
}: PhonePageProps) {
  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <ScreenButton
          isWaiting={isSending}
          label={words.sendCode}
          onPress={onSend}
        />
      }
      insets={insets}
      line={words.phoneLine}
      title={words.phoneTitle}
      onBack={onBack}
    >
      <PhoneField
        defaultCountry={defaultCountry}
        disabled={isSending}
        entrance="none"
        label={words.phone}
        value={phone}
        onValueChange={onPhoneChange}
        {...(problem != null && { error: problem })}
      />
    </ScreenFrame>
  )
}

interface CodePageProps extends PageProps {
  way: TwoFactorWay | null
  phone: string
  code: string
  codeLength: number
  autoFocus: boolean
  wrongCount: number
  onType: (code: string) => void
  onCheck: (code: string) => void
  onResend: (onSent: () => void) => void
  onOtherPhone: () => void
}

export function CodePage({
  words,
  insets,
  problem,
  isSending,
  onBack,
  way,
  phone,
  code,
  codeLength,
  autoFocus,
  wrongCount,
  onType,
  onCheck,
  onResend,
  onOtherPhone,
}: CodePageProps) {
  const styles = useStyles(createStyles)
  const codeField = useRef<TextInputInstance>(null)
  let title = words.appCodeTitle
  let line = words.appCodeLine

  if (way == 'text') {
    title = words.textCodeTitle
    line = words.textCodeLine.replace('{phone}', phone)
  }

  function typeCode(typed: string) {
    if (isSending) {
      return
    }

    const typedCode = keepCodeDigits(typed, codeLength)

    onType(typedCode)

    if (typedCode.length == codeLength && typedCode != code) {
      onCheck(typedCode)
    }
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <ScreenButton
          isWaiting={isSending}
          label={words.check}
          onPress={function check() {
            codeField.current?.focus()
            onCheck(code)
          }}
        />
      }
      insets={insets}
      line={line}
      title={title}
      onBack={onBack}
    >
      <View style={styles.answer}>
        <EmailCodeField
          autoFocus={autoFocus}
          code={code}
          codeLength={codeLength}
          isClosed={isSending}
          isWrong={problem != null}
          label={words.code}
          ref={codeField}
          wrongCount={wrongCount}
          onType={typeCode}
        />

        <Problem message={problem} />

        {mayBeTheClock(way, wrongCount) && (
          <Text accessibilityLiveRegion="polite" style={styles.quietWords}>
            {words.clock}
          </Text>
        )}

        {way == 'text' && (
          <SendAgain
            words={words}
            onOtherPhone={onOtherPhone}
            onResend={onResend}
          />
        )}
      </View>
    </ScreenFrame>
  )
}

interface SendAgainProps {
  words: TwoFactorWords
  onOtherPhone: () => void
  onResend: (onSent: () => void) => void
}

const RESEND_SECONDS = 30

function SendAgain({ words, onOtherPhone, onResend }: SendAgainProps) {
  const styles = useStyles(createStyles)
  const { secondsLeft, startAgain } = useResendWait(RESEND_SECONDS)
  const [isSentAgain, setIsSentAgain] = useState(false)

  return (
    <View>
      {isSentAgain && (
        <Text accessibilityLiveRegion="polite" style={styles.quietWords}>
          {words.sentAgain}
        </Text>
      )}
      <ScreenSendAgain
        isSending={false}
        secondsLeft={secondsLeft}
        words={{
          sendAgain: words.sendAgain,
          otherEmail: words.otherPhone,
          sendAgainIn: function writeWait(timeLeft) {
            return words.sendAgainIn.replace('{time}', timeLeft)
          },
        }}
        onOtherEmail={onOtherPhone}
        onSendAgain={function sendAgain() {
          onResend(function startWaiting() {
            setIsSentAgain(true)
            startAgain()
          })
        }}
      />
    </View>
  )
}

interface DonePageProps {
  words: TwoFactorWords
  insets: ScreenInsets | undefined
  way: TwoFactorWay | null
  phone: string
  onDone: () => void
}

export function DonePage({ words, insets, way, phone, onDone }: DonePageProps) {
  let line = words.appDone

  if (way == 'passkey') {
    line = words.passkeyDone
  }

  if (way == 'text') {
    line = words.textDone.replace('{phone}', phone)
  }

  return (
    <ScreenFrame
      footer={<ScreenButton label={words.done} onPress={onDone} />}
      insets={insets}
      line={line}
      picture={<OrderPicture scene={doneScene} />}
      title={words.doneTitle}
    />
  )
}

interface ProblemProps {
  message: string | undefined
}

function Problem({ message }: ProblemProps) {
  if (message == null) {
    return null
  }

  return <ProblemLine message={message} />
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    keyParts: {
      gap: 24,
    },
    answer: {
      gap: 14,
    },
    quietWords: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
