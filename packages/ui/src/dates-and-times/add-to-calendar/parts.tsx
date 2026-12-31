// How "Add to calendar" works. How it looks is in add-to-calendar.tsx.
import { type ReactNode, useRef, useState } from 'react'
import {
  Linking,
  Platform,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { ButtonStatus } from '../buttons/status-button'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type CalendarChoice,
  listShownCalendars,
  type ShownCalendar,
} from './add-to-calendar-choices'
import {
  canBeSaved,
  type EventForCalendar,
  writeCalendarFile,
  writeFileName,
} from './add-to-calendar-file'
import { writeCalendarLink } from './add-to-calendar-links'
import { CalendarMenu } from './add-to-calendar-menu'
import { canOpenFile, openCalendarFile } from './add-to-calendar-open'
import {
  type AddToCalendarWords,
  englishAddToCalendarWords,
} from './add-to-calendar-words'

export type AddToCalendarVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type AddToCalendarSize = 'sm' | 'md' | 'lg'

// Return true only when the phone says that the event was saved. An iPhone
// knows it and Android doesn't.
export type AddToPhone = (
  event: EventForCalendar,
) => unknown | Promise<boolean | undefined>

export interface AddToCalendarProps {
  event: EventForCalendar
  calendars?: readonly CalendarChoice[]
  // Opens the calendar of the phone, for example with expo-calendar.
  onAddToPhone?: AddToPhone
  // The file of writeCalendarFile on your own server.
  fileUrl?: string
  variant?: AddToCalendarVariant
  size?: AddToCalendarSize
  disabled?: boolean
  words?: SomeWords<AddToCalendarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// What the button of add-to-calendar.tsx shows and does.
export interface CalendarButtonSettings {
  isSaved: boolean
  disabled: boolean
  disabledReason?: string
  failedReason: string
  label: string
  status: ButtonStatus
  onPress: () => void
  onStatusChange: (status: ButtonStatus) => void
}

type AddToCalendarRootProps = Omit<AddToCalendarProps, 'variant' | 'size'> & {
  showButton: (button: CalendarButtonSettings) => ReactNode
}

const USUAL_CALENDARS: readonly CalendarChoice[] = [
  'apple',
  'google',
  'outlook',
]

export function AddToCalendarRoot({
  event,
  calendars = USUAL_CALENDARS,
  onAddToPhone,
  fileUrl,
  disabled = false,
  words: passedWords,
  style,
  entrance,
  showButton,
}: AddToCalendarRootProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const [failedName, setFailedName] = useState('')
  const [savedEvent, setSavedEvent] = useState<string | null>(null)
  const button = useRef<ViewInstance>(null)

  const words = useWords(
    'addToCalendar',
    englishAddToCalendarWords,
    passedWords,
  )

  const shownCalendars = listShownCalendars({
    choices: calendars,
    system: Platform.OS,
    isHandledByApp: onAddToPhone != null,
    canOpenFile: canOpenFile(fileUrl),
    words,
  })
  const [onlyCalendar] = shownCalendars
  const hasTime = canBeSaved(event)

  // A booking that moved has to be saved again.
  const isSaved = savedEvent == nameSavedEvent(event)

  async function openCalendar({ choice, way }: ShownCalendar) {
    if (way == 'app') {
      return onAddToPhone?.(event)
    }

    if (way == 'page' && choice != 'apple' && choice != 'other') {
      return Linking.openURL(writeCalendarLink(choice, event))
    }

    return openCalendarFile({
      text: writeCalendarFile(event),
      name: writeFileName(event),
      url: fileUrl,
    })
  }

  async function handleChoose(calendar: ShownCalendar) {
    setStatus('loading')

    try {
      const answer = await openCalendar(calendar)

      setStatus('idle')

      // An opened page or file doesn't tell whether anybody saved the event.
      if (calendar.way == 'app' && answer === true) {
        setSavedEvent(nameSavedEvent(event))
      }
    } catch (error) {
      console.error({ error })
      setFailedName(calendar.name)
      setStatus('failed')
    }
  }

  function handlePress() {
    if (shownCalendars.length == 1 && onlyCalendar != null) {
      handleChoose(onlyCalendar)
      return
    }

    setIsOpen(isOpen == false)
  }

  function handleClose() {
    setIsOpen(false)
  }

  if (onlyCalendar == null) {
    return null
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View ref={button} collapsable={false}>
        {showButton({
          isSaved,
          disabled: disabled || hasTime == false,
          failedReason: words.didNotOpen(failedName),
          label: pickLabel(isSaved, words),
          status,
          onPress: handlePress,
          onStatusChange: setStatus,
          ...(hasTime == false && { disabledReason: words.noTime }),
        })}
      </View>

      <CalendarMenu
        anchorRef={button}
        calendars={shownCalendars}
        isOpen={isOpen}
        label={words.addToCalendar}
        onChoose={handleChoose}
        onClose={handleClose}
      />
    </Entrance>
  )
}

function nameSavedEvent({ id, from, to }: EventForCalendar): string {
  return [id, from.getTime(), to.getTime()].join(' ')
}

function pickLabel(isSaved: boolean, words: AddToCalendarWords): string {
  if (isSaved) {
    return words.added
  }

  return words.addToCalendar
}
