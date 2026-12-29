import { type ComponentRef, type RefObject, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { SightColumn } from './permission-preview-lines'
import {
  CameraPicture,
  ContactsPicture,
  LocationPicture,
  type LocationPrecision,
  NotificationsPicture,
  type PreviewContact,
  type PreviewMessage,
} from './permission-preview-picture'
import { englishPermissionPreviewWords } from './permission-preview-words'

export type { LocationPrecision, PreviewContact, PreviewMessage }

export type PermissionKind =
  'location' | 'camera' | 'contacts' | 'notifications'

interface PermissionPreviewProps {
  kind: PermissionKind
  title?: string
  description?: string
  sees?: string[]
  neverSees?: string[]
  precision?: LocationPrecision
  defaultPrecision?: LocationPrecision
  onPrecisionChange?: (precision: LocationPrecision) => void
  contacts?: PreviewContact[]
  messages?: PreviewMessage[]
  onContinue?: () => void
  onDecline?: () => void
  seesLabel?: string
  neverSeesLabel?: string
  precisionLabel?: string
  approximateLabel?: string
  exactLabel?: string
  approximateCaption?: string
  exactCaption?: string
  frameLabel?: string
  outsideLabel?: string
  hiddenLabel?: string
  countLabel?: string
  continueLabel?: string
  declineLabel?: string
  style?: StyleProp<ViewStyle>
}

interface GivenAnswer {
  kind: PermissionKind
  answer: 'continue' | 'decline'
}

export function PermissionPreview({
  kind,
  title,
  description,
  sees = [],
  neverSees = [],
  precision,
  defaultPrecision = 'approximate',
  onPrecisionChange,
  contacts = [],
  messages = [],
  onContinue,
  onDecline,
  seesLabel,
  neverSeesLabel,
  precisionLabel,
  approximateLabel,
  exactLabel,
  approximateCaption,
  exactCaption,
  frameLabel,
  outsideLabel,
  hiddenLabel,
  countLabel,
  continueLabel,
  declineLabel,
  style,
}: PermissionPreviewProps) {
  const words = useWords('permissionPreview', englishPermissionPreviewWords, {
    sees: seesLabel,
    neverSees: neverSeesLabel,
    precision: precisionLabel,
    approximate: approximateLabel,
    exact: exactLabel,
    approximateCaption,
    exactCaption,
    inFrame: frameLabel,
    outsideFrame: outsideLabel,
    notificationsInADay: countLabel,
    continue: continueLabel,
    notNow: declineLabel,
  })
  const looks = useLooks(describeLooks)
  const [ownPrecision, setOwnPrecision] = useState(defaultPrecision)
  const [given, setGiven] = useState<GivenAnswer>()
  const approximateChoice = useRef<ComponentRef<typeof View>>(null)
  const exactChoice = useRef<ComponentRef<typeof View>>(null)

  const shownPrecision = precision ?? ownPrecision
  const isAnswered = given?.kind == kind

  let caption = words.approximateCaption

  if (shownPrecision == 'exact') {
    caption = words.exactCaption
  }

  // A label of the app's own stands after the number, as it always has.
  function writeHiddenContacts(count: number) {
    if (hiddenLabel != null) {
      return `${count} ${hiddenLabel}`
    }

    return words.othersHidden(count)
  }

  const spokenParts: string[] = []

  if (kind == 'location') {
    spokenParts.push(caption)
  }

  if (sees.length > 0) {
    spokenParts.push(`${words.sees}: ${sees.join(', ')}.`)
  }

  if (neverSees.length > 0) {
    spokenParts.push(`${words.neverSees}: ${neverSees.join(', ')}.`)
  }

  const summary = spokenParts.join(' ')

  const [firstSummary] = useState(summary)
  const [hasChanged, setHasChanged] = useState(false)

  if (hasChanged == false && summary != firstSummary) {
    setHasChanged(true)
  }

  let announcement = ''

  if (hasChanged) {
    announcement = summary
  }

  function choosePrecision(chosenPrecision: LocationPrecision) {
    if (chosenPrecision == shownPrecision) {
      return
    }

    setOwnPrecision(chosenPrecision)
    onPrecisionChange?.(chosenPrecision)
  }

  // With two choices, every arrow key means the other one.
  function chooseWithArrow(event: KeyDownEvent) {
    if (event.nativeEvent.key.startsWith('Arrow') == false) {
      return
    }

    event.preventDefault()

    if (shownPrecision == 'exact') {
      approximateChoice.current?.focus()
      choosePrecision('approximate')
      return
    }

    exactChoice.current?.focus()
    choosePrecision('exact')
  }

  function continueToTheSystem() {
    setGiven({ kind, answer: 'continue' })
    onContinue?.()
  }

  function declineForNow() {
    setGiven({ kind, answer: 'decline' })
    onDecline?.()
  }

  function drawPicture() {
    switch (kind) {
      case 'location':
        return <LocationPicture caption={caption} precision={shownPrecision} />

      case 'camera':
        return (
          <CameraPicture
            frameLabel={words.inFrame}
            outsideLabel={words.outsideFrame}
          />
        )

      case 'contacts':
        return (
          <ContactsPicture
            contacts={contacts}
            writeHiddenContacts={writeHiddenContacts}
          />
        )

      case 'notifications':
        return (
          <NotificationsPicture
            countLabel={words.notificationsInADay}
            messages={messages}
          />
        )
    }
  }

  return (
    <View style={[looks.frame, style]}>
      {title != null && (
        <View style={looks.heading}>
          <Text role="heading" style={looks.title}>
            {title}
          </Text>
          {description != null && (
            <Text style={looks.description}>{description}</Text>
          )}
        </View>
      )}

      {drawPicture()}

      {kind == 'location' && (
        <View
          accessibilityLabel={words.precision}
          role="radiogroup"
          onKeyDown={chooseWithArrow}
          style={looks.choices}
        >
          <PrecisionChoice
            choiceRef={approximateChoice}
            isChosen={shownPrecision == 'approximate'}
            label={words.approximate}
            precision="approximate"
            onChoose={choosePrecision}
          />
          <PrecisionChoice
            choiceRef={exactChoice}
            isChosen={shownPrecision == 'exact'}
            label={words.exact}
            precision="exact"
            onChoose={choosePrecision}
          />
        </View>
      )}

      {(sees.length > 0 || neverSees.length > 0) && (
        <View style={looks.columns}>
          <SightColumn
            heading={words.sees}
            lines={sees}
            settlesNewLines={hasChanged}
            isSeen
          />
          <SightColumn
            heading={words.neverSees}
            lines={neverSees}
            settlesNewLines={hasChanged}
            isSeen={false}
          />
        </View>
      )}

      <Text accessibilityLiveRegion="polite" style={looks.spokenOnly}>
        {announcement}
      </Text>

      <View style={looks.actions}>
        <AnswerButton
          disabled={isAnswered}
          isChosen={isAnswered && given?.answer == 'decline'}
          label={words.notNow}
          onPress={declineForNow}
        />
        <AnswerButton
          disabled={isAnswered}
          isChosen={isAnswered && given?.answer == 'continue'}
          label={words.continue}
          onPress={continueToTheSystem}
        />
      </View>
    </View>
  )
}

interface PrecisionChoiceProps {
  choiceRef: RefObject<ComponentRef<typeof View> | null>
  precision: LocationPrecision
  label: string
  isChosen: boolean
  onChoose: (precision: LocationPrecision) => void
}

function PrecisionChoice({
  choiceRef,
  precision,
  label,
  isChosen,
  onChoose,
}: PrecisionChoiceProps) {
  const looks = useLooks(describeLooks)

  function choose() {
    onChoose(precision)
  }

  // A radio group is one stop for the Tab key: the chosen one.
  let tabPlace: 0 | -1 = -1

  if (isChosen) {
    tabPlace = 0
  }

  return (
    <Pressable
      aria-checked={isChosen}
      onPress={choose}
      ref={choiceRef}
      role="radio"
      style={[looks.choice, isChosen && looks.chosenChoice]}
      tabIndex={tabPlace}
    >
      <Text style={[looks.choiceWords, isChosen && looks.chosenWords]}>
        {label}
      </Text>
    </Pressable>
  )
}

interface AnswerButtonProps {
  label: string
  disabled: boolean
  isChosen: boolean
  onPress: () => void
}

// Both answers look the same on purpose: nothing pushes toward yes.
function AnswerButton({
  label,
  disabled,
  isChosen,
  onPress,
}: AnswerButtonProps) {
  const looks = useLooks(describeLooks)
  const chosenState = { 'aria-pressed': isChosen }

  return (
    <Pressable
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      role="button"
      style={function styleAnswer({ pressed }) {
        return [
          looks.answer,
          pressed && looks.pressedAnswer,
          disabled && looks.disabledAnswer,
          isChosen && looks.chosenAnswer,
        ]
      }}
      {...chosenState}
    >
      <Text style={looks.answerWords}>{label}</Text>
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 14,
    },
    heading: {
      gap: 4,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    choices: {
      flexDirection: 'row',
      padding: 3,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    choice: {
      flex: 1,
      minHeight: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    chosenChoice: {
      backgroundColor: design.background,
      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.16)',
    },
    choiceWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    chosenWords: {
      color: design.foreground,
    },
    columns: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    spokenOnly: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      opacity: 0,
    },
    actions: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    answer: {
      flex: 1,
      minHeight: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    pressedAnswer: {
      backgroundColor: design.secondary,
    },
    disabledAnswer: {
      opacity: design.disabledOpacity,
    },
    chosenAnswer: {
      opacity: 1,
      borderWidth: 2,
      borderColor: design.foreground,
      backgroundColor: design.secondary,
    },
    answerWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
