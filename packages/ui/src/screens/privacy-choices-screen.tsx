import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Skeleton } from '../feedback/skeleton'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { shieldScene } from '../illustrations/illustration-shield'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { LoadFailed, ProblemLine } from './order-screen-parts'
import {
  hasSameIds,
  isNecessary,
  keepOfferedIds,
  listOptionalPurposes,
  listReceivers,
  type PrivacyPurpose,
  switchPurpose,
} from './privacy-choices-rules'
import { PurposeRow } from './privacy-choices-screen-row'
import {
  englishPrivacyChoicesScreenWords,
  type PrivacyChoicesWords,
} from './privacy-choices-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenOfflineNote } from './screen-offline-note'
import { ScreenRowGroup } from './screen-row'

export type { PrivacyPurpose } from './privacy-choices-rules'
export type { PrivacyChoicesWords } from './privacy-choices-screen-words'

export type PrivacyChoicesStatus = 'ready' | 'loading' | 'offline' | 'failed'

interface SharedProps {
  purposes: readonly PrivacyPurpose[]
  // The purposes somebody said yes to before. Leave it out for somebody who
  // never chose: then everything that isn't necessary is off.
  savedIds?: readonly string[] | undefined
  savedOn?: Date | undefined
  // Gets the ids of every purpose that got a yes, and never the necessary ones.
  onSave: (acceptedIds: string[]) => ScreenAnswer | Promise<ScreenAnswer>
  onPolicy?: (() => void) | undefined
  onDone?: (() => void) | undefined
  onBack?: (() => void) | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

interface PrivacyChoicesScreenProps extends SharedProps {
  status?: PrivacyChoicesStatus
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  locale?: string
  words?: Partial<PrivacyChoicesWords> | undefined
}

export function PrivacyChoicesScreen({
  status = 'ready',
  onRetry,
  locale: passedLocale,
  words: passedWords,
  ...choices
}: PrivacyChoicesScreenProps) {
  const words = useWords(
    'privacyChoicesScreen',
    englishPrivacyChoicesScreenWords,
    passedWords,
  )
  const locale = useLocale(passedLocale)
  const { onBack, insets, style } = choices

  if (status == 'failed') {
    return (
      <LoadFailed
        backLabel={words.back}
        insets={insets}
        scene={shieldScene}
        style={style}
        words={words}
        onBack={onBack}
        onRetry={onRetry}
      />
    )
  }

  if (status == 'loading') {
    return (
      <ScreenFrame
        words={{ back: words.back }}
        insets={insets}
        style={style}
        title={words.title}
        onBack={onBack}
      >
        <LoadingChoices label={words.loadingChoices} />
      </ScreenFrame>
    )
  }

  return (
    <Choices
      {...choices}
      locale={locale}
      offline={status == 'offline'}
      words={words}
    />
  )
}

interface ChoicesProps extends SharedProps {
  offline: boolean
  locale: string | undefined
  words: PrivacyChoicesWords
}

type SaveWay = 'necessary' | 'all' | 'choice'

function Choices({
  purposes,
  savedIds: givenIds,
  savedOn,
  onSave,
  onPolicy,
  onDone,
  onBack,
  insets,
  style,
  offline,
  locale,
  words,
}: ChoicesProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const [savedIds, setSavedIds] = useState(givenIds)
  const [acceptedIds, setAcceptedIds] = useState(function readFirstIds() {
    return keepOfferedIds(purposes, givenIds ?? [])
  })
  const [saveWay, setSaveWay] = useState<SaveWay>('choice')
  const [isSaved, setIsSaved] = useState(false)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const optionalPurposes = listOptionalPurposes(purposes)
  const necessaryPurposes = purposes.filter(isNecessary)
  const receivers = listReceivers(purposes, acceptedIds)
  const hasChanged = hasSameIds(acceptedIds, savedIds ?? []) == false
  let line = words.line

  if (optionalPurposes.length == 0) {
    line = words.nothingToChoose
  }

  if (savedOn != null && optionalPurposes.length > 0) {
    const savedDate = savedOn.toLocaleDateString(locale, { dateStyle: 'long' })

    line = words.chosenOn.replace('{date}', savedDate)
  }

  function switchOne(purposeId: string) {
    clearProblem()
    setIsSaved(false)
    setSaveWay('choice')
    vibrate('tick')
    setAcceptedIds(switchPurpose(acceptedIds, purposeId))
  }

  function save(way: SaveWay, chosenIds: string[]) {
    setSaveWay(way)

    if (offline) {
      setProblem({ message: words.offline })
      return
    }

    send(async function giveToApp() {
      const foundProblem = await onSave(chosenIds)

      if (foundProblem == null) {
        vibrate('success')
        // Only now, so no switch shows a yes that was never saved.
        setAcceptedIds(chosenIds)
        setSavedIds(chosenIds)
        setIsSaved(true)
      }

      return foundProblem
    })
  }

  function acceptAll() {
    save(
      'all',
      optionalPurposes.map(function readId({ id }) {
        return id
      }),
    )
  }

  function showPurpose(purpose: PrivacyPurpose) {
    return (
      <PurposeRow
        accepted={acceptedIds.includes(purpose.id)}
        disabled={isSending}
        key={purpose.id}
        purpose={purpose}
        words={words}
        onSwitch={switchOne}
      />
    )
  }

  function isWaitingFor(way: SaveWay) {
    return isSending && saveWay == way
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <View style={styles.footer}>
          <Receivers receivers={receivers} words={words} />

          <View accessibilityLiveRegion="polite">
            {problem != null && <ProblemLine message={problem.message} />}
            {isSaved && <SavedNote words={words} />}
          </View>

          {isSaved && onDone != null && (
            <ScreenButton label={words.done} onPress={onDone} />
          )}

          {isSaved == false && optionalPurposes.length == 0 && (
            <ScreenButton
              isWaiting={isSending}
              label={words.goOn}
              onPress={function goOn() {
                save('necessary', [])
              }}
            />
          )}

          {isSaved == false && hasChanged && saveWay == 'choice' && (
            <Entrance preset="fade">
              <ScreenButton
                isWaiting={isWaitingFor('choice')}
                label={words.saveChoice}
                onPress={function saveChoice() {
                  save('choice', acceptedIds)
                }}
              />
            </Entrance>
          )}

          {/* A no is as easy as a yes: same size, same look, side by side. */}
          {isSaved == false && optionalPurposes.length > 0 && (
            <View style={styles.quickAnswers}>
              <View style={styles.quickAnswer}>
                <ScreenButton
                  disabled={isSending && saveWay != 'necessary'}
                  isWaiting={isWaitingFor('necessary')}
                  label={words.onlyNecessary}
                  variant="outline"
                  onPress={function acceptNothing() {
                    save('necessary', [])
                  }}
                />
              </View>
              <View style={styles.quickAnswer}>
                <ScreenButton
                  disabled={isSending && saveWay != 'all'}
                  isWaiting={isWaitingFor('all')}
                  label={words.acceptAll}
                  variant="outline"
                  onPress={acceptAll}
                />
              </View>
            </View>
          )}
        </View>
      }
      insets={insets}
      line={line}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      {offline && <ScreenOfflineNote words={words.offline} />}

      {optionalPurposes.length > 0 && (
        <ScreenRowGroup>{optionalPurposes.map(showPurpose)}</ScreenRowGroup>
      )}

      {necessaryPurposes.length > 0 && (
        <ScreenRowGroup title={words.alwaysOn}>
          {necessaryPurposes.map(showPurpose)}
        </ScreenRowGroup>
      )}

      {onPolicy != null && (
        <PolicyLink label={words.policy} onPress={onPolicy} />
      )}
    </ScreenFrame>
  )
}

interface ReceiversProps {
  receivers: readonly string[]
  words: PrivacyChoicesWords
}

// Changes with every switch, so people see what a yes does before they save it.
function Receivers({ receivers, words }: ReceiversProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let line = words.sharedWithNobody
  let sign: IconName = 'lock'

  if (receivers.length > 0) {
    line = words.sharedWith.replace('{companies}', receivers.join(', '))
    sign = 'share'
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.receivers}>
      <Icon color={design.mutedForeground} height={18} name={sign} width={18} />
      <Text style={styles.receiversWords}>{line}</Text>
    </View>
  )
}

interface SavedNoteProps {
  words: PrivacyChoicesWords
}

function SavedNote({ words }: SavedNoteProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Entrance preset="fade" style={styles.saved}>
      <CheckIcon
        color={design.foreground}
        height={22}
        strokeWidth={2}
        width={22}
      />
      <View style={styles.savedWords}>
        <Text style={styles.savedTitle}>{words.saved}</Text>
        <Text style={styles.savedLine}>{words.changeLater}</Text>
      </View>
    </Entrance>
  )
}

interface PolicyLinkProps {
  label: string
  onPress: () => void
}

function PolicyLink({ label, onPress }: PolicyLinkProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.policy, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="link"
      style={pickLook}
      onPress={onPress}
    >
      <Text style={styles.policyWords}>{label}</Text>
    </Pressable>
  )
}

interface LoadingChoicesProps {
  label: string
}

function LoadingChoices({ label }: LoadingChoicesProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessible={true} aria-busy={true} aria-label={label} role="status">
      {LOADING_WIDTHS.map(function showLoadingRow(width) {
        return (
          <View key={width} style={styles.loadingRow}>
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingTitle, { width }]}
              />
              <Skeleton entrance="none" style={styles.loadingLine} />
            </View>
            <Skeleton entrance="none" style={styles.loadingSwitch} />
          </View>
        )
      })}
    </View>
  )
}

const LOADING_WIDTHS = [148, 112, 164, 126] as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    footer: {
      gap: 12,
    },
    receivers: {
      minHeight: 20,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    receiversWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    quickAnswers: {
      flexDirection: 'row',
      gap: 10,
    },
    quickAnswer: {
      flex: 1,
    },
    saved: {
      flexDirection: 'row',
      gap: 10,
      paddingVertical: 4,
    },
    savedWords: {
      flex: 1,
      gap: 2,
    },
    savedTitle: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    savedLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    policy: {
      minHeight: 44,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      marginTop: -12,
    },
    pressed: {
      opacity: 0.6,
    },
    policyWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingVertical: 18,
    },
    loadingWords: {
      flex: 1,
      gap: 9,
    },
    loadingTitle: {
      maxWidth: '100%',
      height: 14,
    },
    loadingLine: {
      width: '82%',
      height: 11,
    },
    loadingSwitch: {
      width: 48,
      height: 28,
      borderRadius: 14,
    },
  })

  return styles
}

prepareStyles(createStyles)
