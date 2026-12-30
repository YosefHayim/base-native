import { type ReactNode, useRef, useState } from 'react'
import {
  ActivityIndicator,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { type CopyForApp, canCopyText, copyText } from '../device/copy-text'
import { PhoneField } from '../fields/phone-field'
import { useBackButton } from '../hooks/use-back-button'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { Icon, type IconName } from '../icons/icon'
import { doneScene } from '../illustrations/illustration-done'
import { Text } from '../words-and-labels/text'
import { keepCodeDigits } from './email-code-digits'
import { EmailCodeField } from './email-code-field'
import { OrderPicture, ProblemLine } from './order-screen-parts'
import { ScreenButton } from './screen-button'
import { ScreenChoices } from './screen-choices'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenOfflineNote } from './screen-offline-note'
import { ScreenRow, ScreenRowGroup } from './screen-row'
import { ScreenSendAgain } from './screen-send-again'
import { mayBeTheClock, type TwoFactorWay } from './two-factor-rules'
import { KeyPlate, KeySquare, RecoveryCodes } from './two-factor-screen-key'
import type { TwoFactorWords } from './two-factor-screen-words'
import { useResendWait } from './use-resend-wait'

export interface TwoFactorKey {
  // What the square holds: otpauth://totp/…
  address: string
  // The same key as letters, to copy or to type.
  key: string
}

export type SaveRecoveryCodes = (
  codes: readonly string[],
) => ScreenAnswer | Promise<ScreenAnswer>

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

interface RecoveryPageProps {
  words: TwoFactorWords
  insets: ScreenInsets | undefined
  codes: readonly string[]
  onCopy: CopyForApp | undefined
  onSave: SaveRecoveryCodes | undefined
  onNext: () => void
}

interface KeepSignProps {
  icon: IconName
  isKept: boolean
}

function KeepSign({ icon, isKept }: KeepSignProps) {
  const design = useDesign()
  let shownIcon = icon

  if (isKept) {
    shownIcon = 'check'
  }

  return (
    <Icon color={design.foreground} height={18} name={shownIcon} width={18} />
  )
}

// It knows whether the codes were copied or saved, so it only asks somebody who
// is about to lose them.
export function RecoveryPage({
  words,
  insets,
  codes,
  onCopy,
  onSave,
  onNext,
}: RecoveryPageProps) {
  const styles = useStyles(createStyles)
  const [isCopied, setIsCopied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [isWarned, setIsWarned] = useState(false)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )
  const isKept = isCopied || isSaved
  const needsWarning = isWarned && isKept == false
  let nextLabel = words.goOn
  let copyLabel = words.copyCodes

  if (needsWarning) {
    nextLabel = words.wroteDown
  }

  if (isCopied) {
    copyLabel = words.copied
  }

  // The codes are only shown once, so going back must not lose them.
  useBackButton(isKept == false, function warnBeforeLeaving() {
    setIsWarned(true)
  })

  async function copyCodes() {
    const didCopy = await copyText(codes.join('\n'), onCopy)

    if (didCopy == false) {
      setProblem({ message: words.failed })
      return
    }

    clearProblem()
    setIsCopied(true)
  }

  function saveCodes() {
    send(async function giveToApp() {
      const foundProblem = await onSave?.(codes)

      if (foundProblem == null) {
        setIsSaved(true)
      }

      return foundProblem
    })
  }

  function goOn() {
    if (isKept || isWarned) {
      onNext()
      return
    }

    setIsWarned(true)
  }

  return (
    <ScreenFrame
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {needsWarning && (
              <Text style={styles.warning}>{words.notKept}</Text>
            )}
          </View>
          <ScreenButton label={nextLabel} onPress={goOn} />
        </>
      }
      insets={insets}
      line={words.recoveryLine}
      title={words.recoveryTitle}
    >
      <RecoveryCodes codes={codes} label={words.recoveryCodes} />

      <View style={styles.keepWays}>
        {canCopyText(onCopy) && (
          <ScreenButton
            label={copyLabel}
            sign={<KeepSign icon="copy" isKept={isCopied} />}
            variant="outline"
            onPress={copyCodes}
          />
        )}
        {onSave != null && (
          <ScreenButton
            isWaiting={isSending}
            label={words.saveCodes}
            sign={<KeepSign icon="download" isKept={isSaved} />}
            variant="outline"
            onPress={saveCodes}
          />
        )}
        <Problem message={problem?.message} />
      </View>
    </ScreenFrame>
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
    keepWays: {
      gap: 10,
    },
    warning: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
